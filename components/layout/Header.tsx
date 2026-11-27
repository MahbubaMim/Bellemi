"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, Heart, ShoppingBag, User, Menu, X, ShieldCheck, ArrowRight } from "lucide-react";
import { MobileMenu } from "./MobileMenu";
import { MegaMenu } from "./MegaMenu";
import { useCart } from "@/lib/cartContext";
import { formatPrice } from "@/lib/utils";

interface Suggestion {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  price: number;
  image: string;
  isGenuineLeather: boolean;
}

export const Header: React.FC = () => {
  const router = useRouter();
  const { itemCount, wishlistIds, setIsCartDrawerOpen } = useCart();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [user, setUser] = useState<{ name: string; role?: string } | null>(null);

  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Check login state
  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      })
      .catch(() => { });
  }, []);

  // Debounced search suggestions
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      fetch(`/api/search/suggestions?q=${encodeURIComponent(searchQuery.trim())}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.suggestions) {
            setSuggestions(data.suggestions);
            setShowSuggestions(true);
          }
        })
        .catch(() => { });
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside listener for suggestions
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowSuggestions(false);
      setIsSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-brand-ivory/95 backdrop-blur-md transition-all duration-300">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-4">
          {/* Left: Mobile hamburger & desktop search */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl text-brand-plum hover:bg-brand-blush/60 transition-colors"
            >
              <Menu className="h-6 w-6" />
            </button>

            {/* Desktop Search Bar with Live Suggestions Dropdown */}
            <div ref={searchContainerRef} className="hidden lg:block relative w-64 xl:w-80">
              <form onSubmit={handleSearchSubmit} role="search" className="relative">
                <input
                  type="text"
                  placeholder="Search bags, dresses, cashmere..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => {
                    if (suggestions.length > 0) setShowSuggestions(true);
                  }}
                  className="w-full rounded-full border border-brand-rose/40 bg-white/80 py-2 pl-10 pr-4 text-xs text-brand-plum placeholder:text-brand-mauve/70 focus:border-brand-champagne focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-champagne/20 transition-all shadow-2xs"
                />
                <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-brand-mauve pointer-events-none" />
              </form>

              {/* Suggestions Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl bg-white p-3 shadow-luxury border border-brand-rose/30 z-50 animate-in fade-in slide-in-from-top-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-brand-mauve px-2 pb-1.5 border-b border-brand-blush">
                    Suggested Products
                  </div>
                  <div className="divide-y divide-brand-blush">
                    {suggestions.map((s) => (
                      <Link
                        key={s.id}
                        href={`/product/${s.slug}`}
                        onClick={() => setShowSuggestions(false)}
                        className="flex items-center gap-3 p-2 hover:bg-brand-blush/40 rounded-xl transition-colors group"
                      >
                        <div className="relative h-10 w-10 rounded-lg overflow-hidden bg-brand-blush/20 shrink-0">
                          <Image src={s.image} alt={s.name} fill className="object-cover" sizes="40px" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="text-xs font-medium text-brand-plum truncate group-hover:text-brand-rose">
                            {s.name}
                          </h5>
                          <div className="flex items-center gap-2 text-[10px] text-brand-mauve">
                            <span>{s.categoryName}</span>
                            {s.isGenuineLeather && (
                              <span className="text-amber-800 font-semibold flex items-center gap-0.5">
                                <ShieldCheck className="h-2.5 w-2.5" />
                                <span>Leather</span>
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="font-serif text-xs font-semibold text-brand-plum shrink-0">
                          {formatPrice(s.price)}
                        </span>
                      </Link>
                    ))}
                  </div>
                  <div className="pt-2 mt-1 border-t border-brand-blush text-center">
                    <button
                      onClick={handleSearchSubmit}
                      className="text-xs text-brand-plum font-semibold hover:text-brand-champagne inline-flex items-center gap-1"
                    >
                      <span>View all results for &ldquo;{searchQuery}&rdquo;</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Center: Belle'Mi wordmark & official rose emblem */}
          <div className="flex-1 lg:flex-none text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 group focus:outline-none text-left"
              aria-label="Belle'Mi home"
            >
              <div className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-full overflow-hidden shadow-soft border border-brand-rose/40 shrink-0 group-hover:scale-105 transition-transform">
                <Image
                  src="/logo.png"
                  alt="Belle'Mi official emblem"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <div>
                <span className="text-2xl sm:text-3xl tracking-tight text-brand-plum font-medium transition-transform duration-300 block group-hover:text-brand-rose">
                  Belle&apos;Mi
                </span>
                <span className="block text-[8px] sm:text-[9px] uppercase tracking-[0.25em] text-brand-mauve -mt-0.5 font-medium">
                  poise in every piece
                </span>
              </div>
            </Link>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center space-x-1 sm:space-x-3">
            {/* Mobile search trigger */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Search items"
              className="lg:hidden p-2 rounded-full text-brand-plum hover:bg-brand-blush/60 transition-colors"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Admin Console Quick Link (Only visible to logged-in Admin) */}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-plum text-brand-champagne text-xs font-semibold hover:bg-brand-plum-light transition-colors shadow-2xs"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin Panel</span>
              </Link>
            )}

            {/* Account Link */}
            <Link
              href="/account"
              aria-label={user ? `Account: ${user.name}` : "My Account"}
              className="flex items-center gap-2 p-2 rounded-full text-brand-plum hover:bg-brand-blush/60 transition-colors"
            >
              <User className="h-5 w-5" />
              {user && (
                <span className="hidden xl:inline text-xs font-medium max-w-[100px] truncate">
                  {user.name.toLowerCase().includes("executive") ? "Valuable Customer" : user.name}
                </span>
              )}
            </Link>

            {/* Wishlist Link */}
            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishlistIds.length} items)`}
              className="relative p-2 rounded-full text-brand-plum hover:bg-brand-blush/60 transition-colors"
            >
              <Heart className="h-5 w-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-rose px-1 text-[10px] font-bold text-white shadow-2xs">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            {/* Cart Link with Drawer Trigger */}
            <button
              onClick={() => setIsCartDrawerOpen(true)}
              aria-label={`Shopping Cart (${itemCount} items)`}
              className="relative p-2 rounded-full text-brand-plum hover:bg-brand-blush/60 transition-colors"
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-plum px-1 text-[10px] font-bold text-brand-ivory shadow-2xs">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Input expansion */}
        {isSearchOpen && (
          <div className="lg:hidden pb-4 pt-1 animate-in fade-in">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                autoFocus
                placeholder="Search bags, pure leather, sarees, abayas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-brand-rose/40 bg-white py-2.5 pl-10 pr-10 text-xs text-brand-plum placeholder:text-brand-mauve focus:border-brand-champagne focus:outline-none"
              />
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-brand-mauve" />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="absolute right-3 top-2.5 p-1 text-brand-mauve"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Desktop Mega Menu Bar */}
      <MegaMenu />

      {/* Mobile Menu Drawer */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        cartCount={itemCount}
        wishlistCount={wishlistIds.length}
      />
    </header>
  );
};
