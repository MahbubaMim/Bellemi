"use client";

import React, { useEffect, useState, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Package,
  Plus,
  Minus,
  Edit2,
  Trash2,
  Search,
  Sparkles,
  CheckCircle2,
  Image as ImageIcon,
  ExternalLink,
  Upload,
  X,
  Palette,
  Scissors,
  SlidersHorizontal,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cartContext";
import { ProductStatus } from "@/lib/sampleProducts";

interface ColorSwatch {
  name: string;
  hex: string;
}

interface CustomSpecRow {
  label: string;
  value: string;
}

function AdminProductsContent() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { refreshCatalog } = useCart();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "ALL");

  // Add / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);

  // Delete confirmation Modal state
  const [deletingProduct, setDeletingProduct] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form fields
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number>(6500);
  const [discountPrice, setDiscountPrice] = useState<number | "">("");
  const [categorySlug, setCategorySlug] = useState("bags");
  const [categoryName, setCategoryName] = useState("Pure Leather Bags");
  const [material, setMaterial] = useState("100% Genuine Full-Grain Leather");
  const [isGenuineLeather, setIsGenuineLeather] = useState(true);
  const [featured, setFeatured] = useState(true);
  const [isUniquePiece, setIsUniquePiece] = useState(true);

  // Stock & Status Tracking State
  const [stock, setStock] = useState<number>(1);
  const [status, setStatus] = useState<ProductStatus>("ACTIVE");

  // Manual Custom Specifications (Add & Cut/Remove dynamic detail rows)
  const [customSpecs, setCustomSpecs] = useState<CustomSpecRow[]>([]);
  const [newSpecLabel, setNewSpecLabel] = useState("");
  const [newSpecValue, setNewSpecValue] = useState("");

  // Multi-Image Gallery State
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [newImageUrlInput, setNewImageUrlInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // Sizes (Interactive Tags - Add & Cut) & Colors State
  const [sizesList, setSizesList] = useState<string[]>(["One Size"]);
  const [newSizeInput, setNewSizeInput] = useState("");
  const [colors, setColors] = useState<ColorSwatch[]>([
    { name: "Vintage Cognac", hex: "#8B4513" },
  ]);
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#3D2B3A");

  const [isSaving, setIsSaving] = useState(false);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/products");
      const data = await res.json();
      if (data.products) {
        setProducts(data.products);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Support URL query params (?action=add or ?edit=id)
  useEffect(() => {
    if (searchParams.get("action") === "add") {
      openAddModal();
    } else if (searchParams.get("edit") && products.length > 0) {
      const target = products.find((p) => p.id === searchParams.get("edit"));
      if (target) openEditModal(target);
    }
  }, [searchParams, products.length]);

  const openAddModal = () => {
    setEditingProduct(null);
    setName("");
    setSlug("");
    setSku(`BLM-${Math.floor(100000 + Math.random() * 900000)}`);
    setDescription("");
    setPrice(3800);
    setDiscountPrice("");
    setCategorySlug("bags");
    setCategoryName("Pure Leather Bags");
    setMaterial("100% Genuine Full-Grain Cowhide Leather");
    setIsGenuineLeather(true);
    setFeatured(true);
    setIsUniquePiece(true);
    setStock(1);
    setStatus("ACTIVE");
    setCustomSpecs([
      { label: "Edition", value: "1-of-1 Handcrafted Unique Piece" },
      { label: "Dimensions", value: "28cm × 20cm × 10cm" },
      { label: "Hardware", value: "24K Champagne Gold Plated Brass" },
      { label: "Lining", value: "Soft Micro-Suede Interior" },
    ]);
    setNewSpecLabel("");
    setNewSpecValue("");
    setImageUrls([
      "/images/products/cognac-python-satchel-1.jpg",
    ]);
    setNewImageUrlInput("");
    setSizesList(["One Size"]);
    setNewSizeInput("");
    setColors([
      { name: "Vintage Cognac", hex: "#8B4513" },
      { name: "Obsidian Plum", hex: "#3D2B3A" },
    ]);
    setNewColorName("");
    setNewColorHex("#3D2B3A");
    setIsModalOpen(true);
  };

  const openEditModal = (p: any) => {
    setEditingProduct(p);
    setName(p.name);
    setSlug(p.slug);
    setSku(p.sku || `BLM-${p.id.toUpperCase().slice(0, 10)}`);
    setDescription(p.description);
    setPrice(p.price);
    setDiscountPrice(p.discountPrice || "");
    setCategorySlug(p.categorySlug);
    setCategoryName(p.categoryName);
    setMaterial(p.material);
    setIsGenuineLeather(Boolean(p.isGenuineLeather));
    setFeatured(Boolean(p.featured));
    setIsUniquePiece(p.isUniquePiece !== undefined ? Boolean(p.isUniquePiece) : (p.stock ?? 1) <= 3);
    setStock(p.stock !== undefined ? Number(p.stock) : 1);
    setStatus(p.status || ((p.stock ?? 1) <= 0 ? "SOLD_OUT" : "ACTIVE"));
    setCustomSpecs(
      p.customSpecs && Array.isArray(p.customSpecs)
        ? [...p.customSpecs]
        : [
            { label: "Craftsmanship", value: p.isGenuineLeather ? "Full-Grain Leather" : "Artisan Tailoring" },
            { label: "Origin", value: "Belle'Mi Dhaka Atelier" },
          ]
    );
    setNewSpecLabel("");
    setNewSpecValue("");
    const existingGallery =
      p.images && p.images.length > 0 ? [...p.images] : p.image ? [p.image] : [];
    setImageUrls(existingGallery);
    setNewImageUrlInput("");
    setSizesList(p.sizes && p.sizes.length > 0 ? [...p.sizes] : ["One Size"]);
    setNewSizeInput("");
    setColors(
      p.colors && p.colors.length > 0
        ? [...p.colors]
        : [{ name: "Standard", hex: "#3D2B3A" }]
    );
    setNewColorName("");
    setNewColorHex("#3D2B3A");
    setIsModalOpen(true);
  };

  // Inline Quick Stock Adjust (+/- or direct input)
  const handleQuickStockChange = async (product: any, nextStock: number) => {
    const cleanStock = Math.max(0, nextStock);
    const autoStatus: ProductStatus =
      cleanStock <= 0
        ? "SOLD_OUT"
        : product.status === "SOLD_OUT"
        ? "ACTIVE"
        : product.status || "ACTIVE";

    // Optimistic UI update
    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? { ...item, stock: cleanStock, status: autoStatus } : item
      )
    );

    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: cleanStock, status: autoStatus }),
      });
      if (res.ok) {
        showToast({
          type: "success",
          title: "Stock Updated",
          message: `"${product.name}" stock set to ${cleanStock} (${autoStatus}).`,
          duration: 2000,
        });
        refreshCatalog();
      }
    } catch {
      loadProducts();
    }
  };

  // Inline Quick Product Status Change
  const handleQuickStatusChange = async (product: any, nextStatus: ProductStatus) => {
    const nextStock =
      nextStatus === "SOLD_OUT"
        ? 0
        : nextStatus === "ACTIVE" && (product.stock ?? 0) === 0
        ? 1
        : product.stock ?? 1;

    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? { ...item, status: nextStatus, stock: nextStock } : item
      )
    );

    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, stock: nextStock }),
      });
      if (res.ok) {
        showToast({
          type: "info",
          title: "Product Status Updated",
          message: `"${product.name}" is now marked as ${nextStatus.replace("_", " ")}.`,
          duration: 2500,
        });
        refreshCatalog();
      }
    } catch {
      loadProducts();
    }
  };

  // Manual Custom Specifications: Add & Cut/Remove
  const handleAddCustomSpec = () => {
    const cleanLabel = newSpecLabel.trim();
    const cleanVal = newSpecValue.trim();
    if (!cleanLabel || !cleanVal) return;
    setCustomSpecs((prev) => [...prev, { label: cleanLabel, value: cleanVal }]);
    setNewSpecLabel("");
    setNewSpecValue("");
  };

  const handleUpdateCustomSpec = (index: number, field: "label" | "value", val: string) => {
    setCustomSpecs((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: val } : row))
    );
  };

  const handleCutCustomSpec = (index: number) => {
    setCustomSpecs((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Sizes Tags: Add & Cut/Remove
  const handleAddSizeTag = () => {
    const clean = newSizeInput.trim();
    if (!clean) return;
    const splitTags = clean
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setSizesList((prev) => {
      const next = [...prev];
      for (const t of splitTags) {
        if (!next.includes(t)) next.push(t);
      }
      return next;
    });
    setNewSizeInput("");
  };

  const handleCutSizeTag = (sizeToCut: string) => {
    setSizesList((prev) => prev.filter((s) => s !== sizeToCut));
  };

  // Handle Local Multi-File Image Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append("files", file);
    });

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        showToast({
          type: "error",
          title: "Upload Failed",
          message: data.error || "Could not upload image(s).",
        });
        return;
      }

      if (data.urls && Array.isArray(data.urls)) {
        setImageUrls((prev) => [...prev, ...data.urls]);
        showToast({
          type: "success",
          title: "Photos Uploaded",
          message: `Added ${data.urls.length} photo(s) to the product gallery.`,
        });
      }
    } catch {
      showToast({
        type: "error",
        title: "Upload Error",
        message: "Failed to upload image files to server.",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleAddExternalImageUrl = () => {
    const trimmed = newImageUrlInput.trim();
    if (!trimmed) return;
    if (
      !trimmed.startsWith("http://") &&
      !trimmed.startsWith("https://") &&
      !trimmed.startsWith("/")
    ) {
      showToast({
        type: "error",
        title: "Invalid Image URL",
        message: "URL must start with https://, http://, or /",
      });
      return;
    }
    if (!imageUrls.includes(trimmed)) {
      setImageUrls((prev) => [...prev, trimmed]);
    }
    setNewImageUrlInput("");
  };

  const handleRemoveImage = (index: number) => {
    setImageUrls((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSetPrimaryImage = (index: number) => {
    if (index === 0) return;
    setImageUrls((prev) => {
      const next = [...prev];
      const [selected] = next.splice(index, 1);
      next.unshift(selected);
      return next;
    });
  };

  const handleAddColorSwatch = () => {
    const cleanName = newColorName.trim();
    if (!cleanName) return;
    setColors((prev) => [...prev, { name: cleanName, hex: newColorHex }]);
    setNewColorName("");
  };

  const handleRemoveColorSwatch = (index: number) => {
    setColors((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    if (imageUrls.length === 0) {
      showToast({
        type: "error",
        title: "Image Required",
        message: "Please upload or add at least one product image.",
      });
      return;
    }

    setIsSaving(true);

    // Filter out any empty spec rows
    const validCustomSpecs = customSpecs.filter(
      (s) => s.label.trim().length > 0 && s.value.trim().length > 0
    );

    const payload = {
      name,
      slug:
        slug.trim() ||
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
      sku: sku.trim() || `BLM-${Date.now().toString().slice(-6)}`,
      description,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : null,
      categorySlug,
      categoryName,
      material,
      isGenuineLeather,
      featured,
      isUniquePiece,
      stock: Number(stock),
      status: Number(stock) <= 0 && status === "ACTIVE" ? "SOLD_OUT" : status,
      customSpecs: validCustomSpecs,
      image: imageUrls[0],
      images: imageUrls,
      sizes: sizesList.length > 0 ? sizesList : ["One Size"],
      colors:
        colors.length > 0 ? colors : [{ name: "Standard", hex: "#3D2B3A" }],
    };

    try {
      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products";
      const method = editingProduct ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        showToast({
          type: "error",
          title: "Save Failed",
          message: data.error || "Could not save product.",
        });
        return;
      }

      showToast({
        type: "success",
        title: editingProduct ? "Product Updated" : "Unique Piece Published",
        message: `"${name}" saved with ${payload.stock} in stock (${payload.status}).`,
      });
      setIsModalOpen(false);
      await loadProducts();
      await refreshCatalog();
    } catch {
      showToast({
        type: "error",
        title: "Network Error",
        message: "Failed to communicate with server.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDeleteProduct = async () => {
    if (!deletingProduct) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/admin/products/${deletingProduct.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast({
          type: "info",
          title: "Product Cut from Catalog",
          message: `"${deletingProduct.name}" has been permanently removed from the storefront.`,
        });
        setDeletingProduct(null);
        await loadProducts();
        await refreshCatalog();
      } else {
        showToast({
          type: "error",
          title: "Delete Failed",
          message: "Could not remove product.",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const pStatus = p.status || ((p.stock ?? 1) <= 0 ? "SOLD_OUT" : "ACTIVE");
    if (statusFilter !== "ALL") {
      if (statusFilter === "LOW_STOCK") {
        if ((p.stock ?? 1) > 5 || (p.stock ?? 1) <= 0) return false;
      } else if (pStatus !== statusFilter) {
        return false;
      }
    }
    if (categoryFilter !== "all" && p.categorySlug !== categoryFilter) {
      return false;
    }
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q) ||
      p.material.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      (p.sku && p.sku.toLowerCase().includes(q))
    );
  });

  const activeCount = products.filter((p) => (p.status || "ACTIVE") === "ACTIVE").length;
  const soldOutCount = products.filter((p) => p.status === "SOLD_OUT" || (p.stock ?? 1) <= 0).length;
  const reservedCount = products.filter((p) => p.status === "RESERVED").length;
  const draftCount = products.filter((p) => p.status === "DRAFT").length;

  return (
    <div className="p-6 md:p-10 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-neutral-200 gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.22em] text-neutral-400 font-semibold block mb-1.5">
            UNIQUE INVENTORY &amp; STATUS CONTROL
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-neutral-900 font-normal">
            Products &amp; Unique Pieces ({products.length})
          </h1>
          <p className="text-xs text-neutral-500 mt-1.5">
            Manually add or cut custom product details, track live stock counts, and switch product status (Active, Reserved, Sold Out, Draft).
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Link
            href="/shop"
            target="_blank"
            className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-200 text-xs font-medium px-4 py-2.5 rounded-lg transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5 text-neutral-400" />
            <span>Preview Live Shop</span>
          </Link>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>+ Add New Product</span>
          </button>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "ALL", label: `All Pieces (${products.length})` },
          { id: "ACTIVE", label: `Active / Live (${activeCount})` },
          { id: "LOW_STOCK", label: "Low Stock (1-5 Left)" },
          { id: "RESERVED", label: `Reserved / Hold (${reservedCount})` },
          { id: "SOLD_OUT", label: `Sold Out (${soldOutCount})` },
          { id: "DRAFT", label: `Draft / Hidden (${draftCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all ${
              statusFilter === tab.id
                ? "bg-black text-white font-semibold shadow-2xs"
                : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-neutral-200/80 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-2 flex-1 max-w-md bg-neutral-50 px-3 py-2 rounded-lg border border-neutral-200">
          <Search className="h-4 w-4 text-neutral-400 shrink-0" />
          <input
            type="text"
            placeholder="Search by title, SKU, material, category, or slug..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs text-neutral-900 focus:outline-none bg-transparent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-neutral-400 hover:text-neutral-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-800 focus:border-black focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="bags">Bags &amp; Pure Leather</option>
            <option value="winter-collection">Winter Collection</option>
            <option value="dresses-ethnic-wear">Dresses &amp; Ethnic Wear</option>
            <option value="tops-bottoms">Tops &amp; Bottoms</option>
            <option value="footwear">Footwear</option>
            <option value="accessories">Accessories</option>
          </select>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>+ Add Product</span>
          </button>

          <span className="text-xs text-neutral-400 font-medium">
            Showing {filteredProducts.length} of {products.length} pieces
          </span>
        </div>
      </div>

      {/* Products Table with Live Stock & Status Trackers */}
      <div className="bg-white rounded-xl border border-neutral-200/80 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 text-neutral-500 uppercase text-[10px] tracking-wider border-b border-neutral-200">
              <tr>
                <th className="py-3.5 px-4">Piece &amp; SKU</th>
                <th className="py-3.5 px-4">Category &amp; Specs</th>
                <th className="py-3.5 px-4">Price / Sale</th>
                <th className="py-3.5 px-4">Stock Tracker</th>
                <th className="py-3.5 px-4">Product Status</th>
                <th className="py-3.5 px-4">Variants &amp; Colors</th>
                <th className="py-3.5 px-4 text-right">Manage / Cut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-400 font-serif">
                    Loading catalog inventory...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-neutral-500">
                    <Package className="h-10 w-10 text-neutral-300 mx-auto mb-2" />
                    <p className="font-serif text-base text-neutral-900 mb-1">No products found</p>
                    <p className="text-xs text-neutral-400 mb-4">No products match your search or filter criteria.</p>
                    <button
                      type="button"
                      onClick={openAddModal}
                      className="inline-flex items-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>+ Add New Product</span>
                    </button>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const galleryCount = p.images?.length || 1;
                  const currentStock = p.stock ?? 1;
                  const currentStatus: ProductStatus =
                    p.status || (currentStock <= 0 ? "SOLD_OUT" : "ACTIVE");
                  const specCount = p.customSpecs?.length || 0;

                  return (
                    <tr key={p.id} className="hover:bg-neutral-50/80 transition-colors">
                      {/* Item Thumbnail, Name & SKU */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-13 w-13 rounded-lg bg-neutral-100 overflow-hidden shrink-0 border border-neutral-200">
                            <img
                              src={p.images?.[0] || p.image}
                              alt={p.name}
                              className="h-full w-full object-cover"
                            />
                            {galleryCount > 1 && (
                              <span className="absolute bottom-0.5 right-0.5 bg-black/80 text-white text-[9px] font-bold px-1 rounded">
                                +{galleryCount - 1}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 max-w-[220px]">
                            <Link
                              href={`/product/${p.slug}`}
                              target="_blank"
                              className="font-semibold text-neutral-900 hover:underline inline-flex items-center gap-1 truncate max-w-full"
                              title={p.name}
                            >
                              <span className="truncate">{p.name}</span>
                              <ExternalLink className="h-2.5 w-2.5 opacity-50 shrink-0" />
                            </Link>
                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                              <span className="text-[10px] font-mono text-neutral-500 bg-neutral-100 px-1.5 py-0.2 rounded">
                                {p.sku || `BLM-${p.id.slice(0, 6).toUpperCase()}`}
                              </span>
                              {(p.isUniquePiece || currentStock === 1) && (
                                <span className="text-[9px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded">
                                  1-of-1 Unique
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category & Custom Details Count */}
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-neutral-900 block">
                          {p.categoryName}
                        </span>
                        <span
                          className="text-[11px] text-neutral-400 truncate block max-w-[160px]"
                          title={p.material}
                        >
                          {p.material}
                        </span>
                        <button
                          onClick={() => openEditModal(p)}
                          className="text-[10px] text-amber-800 hover:underline font-medium mt-0.5 inline-flex items-center gap-1"
                        >
                          <SlidersHorizontal className="h-2.5 w-2.5" />
                          <span>{specCount} custom detail rows</span>
                        </button>
                      </td>

                      {/* Price & Discount */}
                      <td className="py-3.5 px-4">
                        <span className="font-serif font-bold text-neutral-900 block">
                          {formatPrice(p.discountPrice || p.price)}
                        </span>
                        {p.discountPrice && (
                          <span className="text-[11px] text-neutral-400 line-through block">
                            {formatPrice(p.price)}
                          </span>
                        )}
                      </td>

                      {/* Live Stock Tracker (+/-) */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="inline-flex items-center border border-neutral-200 rounded-lg bg-white overflow-hidden">
                            <button
                              type="button"
                              onClick={() => handleQuickStockChange(p, currentStock - 1)}
                              className="p-1.5 text-neutral-600 hover:bg-neutral-100 transition-colors"
                              title="Cut 1 from stock"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span
                              className={`px-2.5 text-xs font-mono font-bold min-w-[36px] text-center ${
                                currentStock <= 0
                                  ? "text-rose-600"
                                  : currentStock <= 3
                                  ? "text-amber-700"
                                  : "text-neutral-900"
                              }`}
                            >
                              {currentStock}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuickStockChange(p, currentStock + 1)}
                              className="p-1.5 text-neutral-600 hover:bg-neutral-100 transition-colors"
                              title="Add 1 to stock"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span
                            className={`text-[10px] font-semibold ${
                              currentStock <= 0
                                ? "text-rose-600"
                                : currentStock <= 5
                                ? "text-amber-700"
                                : "text-emerald-700"
                            }`}
                          >
                            {currentStock <= 0
                              ? "0 left"
                              : `${currentStock} left`}
                          </span>
                        </div>
                      </td>

                      {/* Live Product Status Tracker Dropdown */}
                      <td className="py-3.5 px-4">
                        <select
                          value={currentStatus}
                          onChange={(e) =>
                            handleQuickStatusChange(p, e.target.value as ProductStatus)
                          }
                          className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider border focus:outline-none cursor-pointer ${
                            currentStatus === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : currentStatus === "RESERVED"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : currentStatus === "SOLD_OUT"
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-neutral-100 text-neutral-600 border-neutral-300"
                          }`}
                        >
                          <option value="ACTIVE">● ACTIVE (Live)</option>
                          <option value="RESERVED">● RESERVED (Hold)</option>
                          <option value="SOLD_OUT">● SOLD OUT</option>
                          <option value="DRAFT">● DRAFT (Hidden)</option>
                        </select>
                      </td>

                      {/* Variants (Sizes & Colors) */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <span className="text-[10px] text-neutral-700 font-medium block">
                            {p.sizes?.join(", ") || "One Size"}
                          </span>
                          {p.colors && p.colors.length > 0 && (
                            <div className="flex items-center gap-1">
                              {p.colors.slice(0, 5).map((c: ColorSwatch, idx: number) => (
                                <span
                                  key={idx}
                                  title={c.name}
                                  className="h-3 w-3 rounded-full border border-black/20 inline-block"
                                  style={{ backgroundColor: c.hex }}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Actions: Edit Details or Cut Product */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(p)}
                            className="px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-100 transition-colors inline-flex items-center gap-1 text-[11px] font-medium"
                            title="Add or cut product details, photos, and stock"
                          >
                            <Edit2 className="h-3 w-3" />
                            <span>Edit Details</span>
                          </button>
                          <button
                            onClick={() => setDeletingProduct(p)}
                            className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors inline-flex items-center gap-1 text-[11px] font-medium"
                            title="Cut / Remove product from catalog"
                          >
                            <Scissors className="h-3 w-3" />
                            <span>Cut</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add / Edit Unique Product with Manual Detail Builder & Stock/Status Control */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          editingProduct
            ? `Edit Unique Piece: ${editingProduct.name}`
            : "Add New Unique Product to Belle'Mi"
        }
        size="lg"
      >
        <form onSubmit={handleSaveProduct} className="space-y-5 text-xs">
          {/* Title, SKU & Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <Input
                label="Product Title *"
                required
                placeholder="e.g. Sovereign Python-Embossed Leather Satchel"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <Input
              label="Unique Piece Code / SKU"
              placeholder="e.g. BLM-894120"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
            />
          </div>

          {/* Stock Tracker, Product Status & Category */}
          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-3">
            <span className="text-[11px] uppercase tracking-wider font-bold text-neutral-700 block">
              1. Stock Tracking &amp; Product Status
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700 mb-1">
                  Available Stock Quantity *
                </label>
                <div className="flex items-center border border-neutral-300 rounded-xl bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      const next = Math.max(0, Number(stock) - 1);
                      setStock(next);
                      if (next === 0) setStatus("SOLD_OUT");
                    }}
                    className="px-3 py-2 text-neutral-700 hover:bg-neutral-100 font-bold"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min={0}
                    required
                    value={stock}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value));
                      setStock(val);
                      if (val === 0) setStatus("SOLD_OUT");
                      else if (status === "SOLD_OUT") setStatus("ACTIVE");
                    }}
                    className="w-full text-center font-mono font-bold text-sm text-neutral-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = Number(stock) + 1;
                      setStock(next);
                      if (status === "SOLD_OUT") setStatus("ACTIVE");
                    }}
                    className="px-3 py-2 text-neutral-700 hover:bg-neutral-100 font-bold"
                  >
                    +
                  </button>
                </div>
                <span className="text-[10px] text-neutral-500 mt-1 block">
                  Set to 1 for a 1-of-1 unique item.
                </span>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700 mb-1">
                  Product Status *
                </label>
                <select
                  value={status}
                  onChange={(e) => {
                    const nextSt = e.target.value as ProductStatus;
                    setStatus(nextSt);
                    if (nextSt === "SOLD_OUT") setStock(0);
                    else if (nextSt === "ACTIVE" && stock === 0) setStock(1);
                  }}
                  className="w-full rounded-xl border border-neutral-300 bg-white p-2.5 text-xs font-semibold text-neutral-900 focus:border-black focus:outline-none"
                >
                  <option value="ACTIVE">ACTIVE (Available in Shop)</option>
                  <option value="RESERVED">RESERVED (On Hold for Client)</option>
                  <option value="SOLD_OUT">SOLD OUT (Archive Display)</option>
                  <option value="DRAFT">DRAFT (Hidden from Public)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-neutral-700 mb-1">
                  Product Category *
                </label>
                <select
                  value={categorySlug}
                  onChange={(e) => {
                    setCategorySlug(e.target.value);
                    setCategoryName(e.target.options[e.target.selectedIndex].text);
                  }}
                  className="w-full rounded-xl border border-neutral-300 bg-white p-2.5 text-xs text-neutral-900 focus:border-black focus:outline-none"
                >
                  <option value="bags">Pure Leather Bags</option>
                  <option value="winter-collection">Winter Collection</option>
                  <option value="dresses-ethnic-wear">Dresses &amp; Ethnic Wear</option>
                  <option value="tops-bottoms">Tops &amp; Bottoms</option>
                  <option value="footwear">Footwear</option>
                  <option value="accessories">Accessories</option>
                </select>
              </div>
            </div>
          </div>

          {/* Pricing & Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Regular Price (BDT) *"
              type="number"
              required
              min={1}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
            />

            <Input
              label="Discount / Sale Price (BDT)"
              type="number"
              placeholder="Optional (leave blank to cut sale)"
              value={discountPrice}
              onChange={(e) =>
                setDiscountPrice(e.target.value ? Number(e.target.value) : "")
              }
            />

            <Input
              label="URL Slug (Auto if blank)"
              placeholder="e.g. sovereign-leather-satchel"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
          </div>

          {/* Primary Material & Story */}
          <Input
            label="Primary Material &amp; Craftsmanship Headline *"
            required
            placeholder="e.g. 100% Genuine Full-Grain Vegetable-Tanned Cowhide Leather"
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
          />

          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-neutral-800 mb-1">
              Product Description &amp; Styling Notes *
            </label>
            <textarea
              required
              rows={3}
              placeholder="Write the unique details of this piece..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 bg-white p-2.5 text-xs text-neutral-900 focus:border-black focus:outline-none"
            />
          </div>

          {/* Manual Custom Product Details & Specifications (Add & Cut/Remove freely) */}
          <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider font-bold text-neutral-900 flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-amber-700" />
                  <span>2. Unique Product Details &amp; Custom Specs ({customSpecs.length})</span>
                </span>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Since every Belle&apos;Mi product is unique, manually add any custom specification (Dimensions, Strap Drop, Origin, Stitch Count, Condition) or cut any row you don&apos;t need.
                </p>
              </div>
            </div>

            {/* Existing Custom Detail Rows */}
            {customSpecs.length > 0 ? (
              <div className="space-y-2">
                {customSpecs.map((spec, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={spec.label}
                      onChange={(e) => handleUpdateCustomSpec(idx, "label", e.target.value)}
                      placeholder="Detail Label (e.g. Dimensions)"
                      className="w-1/3 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-900 focus:border-black focus:outline-none"
                    />
                    <input
                      type="text"
                      value={spec.value}
                      onChange={(e) => handleUpdateCustomSpec(idx, "value", e.target.value)}
                      placeholder="Detail Value (e.g. 28cm x 20cm)"
                      className="flex-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-800 focus:border-black focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleCutCustomSpec(idx)}
                      className="px-2.5 py-1.5 rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1 text-[11px] font-medium shrink-0"
                      title="Cut this detail row"
                    >
                      <Scissors className="h-3 w-3" />
                      <span>Cut</span>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-neutral-400 italic">
                No custom detail rows active. Add a custom specification below.
              </p>
            )}

            {/* Add New Custom Detail Row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-amber-200/60">
              <input
                type="text"
                placeholder="New Detail Name (e.g. Weight, Pockets, Care)"
                value={newSpecLabel}
                onChange={(e) => setNewSpecLabel(e.target.value)}
                className="sm:w-1/3 rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs text-neutral-900 focus:border-black focus:outline-none"
              />
              <input
                type="text"
                placeholder="Detail Value (e.g. 2 Inner Zip Pockets + Key Clochette)"
                value={newSpecValue}
                onChange={(e) => setNewSpecValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomSpec();
                  }
                }}
                className="flex-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs text-neutral-900 focus:border-black focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomSpec}
                className="px-3 py-2 rounded-lg bg-black text-white text-xs font-semibold hover:bg-neutral-800 inline-flex items-center justify-center gap-1 shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Detail</span>
              </button>
            </div>
          </div>

          {/* Interactive Sizes & Colors (Add & Cut Tags) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Sizes Manager */}
            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-3">
              <span className="text-xs uppercase tracking-wider font-bold text-neutral-800 block">
                3. Sizes / Dimensions Variants
              </span>
              <div className="flex flex-wrap gap-1.5">
                {sizesList.map((sz) => (
                  <span
                    key={sz}
                    className="inline-flex items-center gap-1.5 bg-white border border-neutral-300 rounded-lg px-2.5 py-1 text-xs font-medium text-neutral-900"
                  >
                    <span>{sz}</span>
                    <button
                      type="button"
                      onClick={() => handleCutSizeTag(sz)}
                      className="text-neutral-400 hover:text-rose-600"
                      title={`Cut size ${sz}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Add size (e.g. One Size, S, M, Free Size)"
                  value={newSizeInput}
                  onChange={(e) => setNewSizeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSizeTag();
                    }
                  }}
                  className="flex-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-900 focus:outline-none"
                />
                <Button type="button" onClick={handleAddSizeTag} variant="outline" size="sm" className="text-xs">
                  Add Size
                </Button>
              </div>
            </div>

            {/* Colors Manager */}
            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-3">
              <span className="text-xs uppercase tracking-wider font-bold text-neutral-800 flex items-center gap-1.5">
                <Palette className="h-3.5 w-3.5 text-neutral-600" />
                <span>4. Color Swatches</span>
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                {colors.map((c, idx) => (
                  <div
                    key={`${c.name}-${idx}`}
                    className="inline-flex items-center gap-1.5 bg-white border border-neutral-300 rounded-lg pl-2 pr-2 py-1 text-xs"
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/20"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="text-neutral-900 font-medium">{c.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveColorSwatch(idx)}
                      className="text-neutral-400 hover:text-rose-600 ml-0.5"
                      title={`Cut color ${c.name}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={newColorHex}
                  onChange={(e) => setNewColorHex(e.target.value)}
                  className="h-8 w-9 rounded cursor-pointer border border-neutral-300 bg-white p-0.5"
                  title="Choose swatch color"
                />
                <input
                  type="text"
                  placeholder="Color name (e.g. Cognac)"
                  value={newColorName}
                  onChange={(e) => setNewColorName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddColorSwatch();
                    }
                  }}
                  className="flex-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-900 focus:outline-none"
                />
                <Button
                  type="button"
                  onClick={handleAddColorSwatch}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                >
                  Add
                </Button>
              </div>
            </div>
          </div>

          {/* Multi-Image Gallery & Local Device Upload Section */}
          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-3">
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-neutral-800 flex items-center gap-1.5">
                <ImageIcon className="h-4 w-4 text-neutral-600" />
                <span>5. Product Photography Gallery ({imageUrls.length} photos)</span>
              </span>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                কোনো ইমেজ হোস্টিং সাইটের প্রয়োজন নেই! আপনার কম্পিউটার বা ফোন থেকে সরাসরি ছবি সিলেক্ট করুন—ছবিগুলো সরাসরি আপনার প্রজেক্টের ফোল্ডারে সেভ হবে।
              </p>
            </div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />

            {/* Large Drag & Drop / Click to Upload Box */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  const syntheticEvent = {
                    target: { files: e.dataTransfer.files },
                  } as unknown as React.ChangeEvent<HTMLInputElement>;
                  handleFileUpload(syntheticEvent);
                }
              }}
              className="border-2 border-dashed border-neutral-300 hover:border-black hover:bg-neutral-100/60 transition-all rounded-xl p-5 text-center cursor-pointer group bg-white shadow-2xs"
            >
              <div className="flex flex-col items-center justify-center gap-1.5">
                <div className="h-10 w-10 rounded-full bg-neutral-100 group-hover:bg-black group-hover:text-white transition-colors flex items-center justify-center text-neutral-600">
                  <Upload className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold text-neutral-900 mt-1">
                  {isUploading ? "Uploading photos to server..." : "Click to Browse Photos from Computer / Phone"}
                </span>
                <span className="text-[11px] text-neutral-500">
                  Select 1 or multiple photos (JPG, PNG, WebP) directly from your device storage
                </span>
              </div>
            </div>

            {/* Gallery Thumbnails Grid */}
            {imageUrls.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-neutral-700">
                    Uploaded Photos (First photo is the Cover Image):
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[11px] font-semibold text-neutral-900 hover:underline inline-flex items-center gap-1"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Upload More Photos</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {imageUrls.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className={`group relative aspect-4/5 rounded-xl overflow-hidden border-2 bg-white shadow-2xs ${
                        idx === 0 ? "border-black ring-1 ring-black" : "border-neutral-200"
                      }`}
                    >
                      <img
                        src={url}
                        alt={`Gallery ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />

                      {idx === 0 ? (
                        <span className="absolute top-1.5 left-1.5 bg-black text-white text-[9px] font-bold uppercase px-1.5 py-0.5 rounded shadow-sm">
                          Cover
                        </span>
                      ) : (
                        <span className="absolute top-1.5 left-1.5 bg-white/90 text-neutral-700 text-[9px] font-medium px-1 py-0.5 rounded shadow-2xs">
                          #{idx + 1}
                        </span>
                      )}

                      {/* Controls Overlay */}
                      <div className="absolute inset-x-1 bottom-1 flex items-center justify-between gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/90 p-1 rounded-lg">
                        {idx !== 0 ? (
                          <button
                            type="button"
                            onClick={() => handleSetPrimaryImage(idx)}
                            className="text-[9px] text-amber-300 hover:underline font-semibold px-1"
                            title="Make this the cover photo"
                          >
                            Set Cover
                          </button>
                        ) : (
                          <span className="text-[9px] text-white/80 px-1">Primary</span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="p-0.5 text-rose-300 hover:text-white"
                          title="Cut / Remove this photo"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Optional External URL Toggle */}
            <div className="pt-2 border-t border-neutral-200 flex items-center gap-2">
              <span className="text-[10px] text-neutral-400 whitespace-nowrap">Or Image URL (Optional):</span>
              <input
                type="text"
                placeholder="https://... or /images/..."
                value={newImageUrlInput}
                onChange={(e) => setNewImageUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddExternalImageUrl();
                  }
                }}
                className="flex-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs text-neutral-700 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddExternalImageUrl}
                className="px-2.5 py-1 text-xs font-medium border border-neutral-300 rounded-lg hover:bg-neutral-100 bg-white"
              >
                Add Link
              </button>
            </div>
          </div>

          {/* Badges & Unique Piece Checkboxes */}
          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="flex items-center gap-2 cursor-pointer font-medium text-neutral-800">
              <input
                type="checkbox"
                checked={isUniquePiece}
                onChange={(e) => setIsUniquePiece(e.target.checked)}
                className="rounded text-black"
              />
              <span>Mark as Unique / Limited Edition Piece</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-medium text-neutral-800">
              <input
                type="checkbox"
                checked={isGenuineLeather}
                onChange={(e) => setIsGenuineLeather(e.target.checked)}
                className="rounded text-black"
              />
              <span>100% Genuine Leather Badge &amp; Care Guide</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-medium text-neutral-800">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="rounded text-black"
              />
              <span>Feature on Homepage</span>
            </label>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-neutral-200">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setIsModalOpen(false)}
              className="text-xs"
            >
              Cancel
            </Button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-black hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-50"
            >
              {isSaving
                ? "Saving..."
                : editingProduct
                ? "Save Product & Details"
                : "Publish Unique Product"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Confirm Cut / Delete Product */}
      <Modal
        isOpen={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        title="Cut / Remove Product from Catalog"
        size="sm"
      >
        {deletingProduct && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-rose-50/70 border border-rose-200">
              <img
                src={deletingProduct.images?.[0] || deletingProduct.image}
                alt={deletingProduct.name}
                className="h-12 w-12 rounded-lg object-cover shrink-0"
              />
              <div>
                <h4 className="font-semibold text-neutral-900 text-sm">
                  {deletingProduct.name}
                </h4>
                <span className="text-neutral-500">
                  {deletingProduct.categoryName} • {formatPrice(deletingProduct.price)}
                </span>
              </div>
            </div>

            <p className="text-neutral-700 leading-relaxed">
              Are you sure you want to permanently cut{" "}
              <strong>{deletingProduct.name}</strong> from the live storefront? (Tip: If it is simply sold out, you can change its status to <strong>SOLD OUT</strong> or <strong>DRAFT</strong> instead.)
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDeletingProduct(null)}
                className="text-xs"
              >
                Keep Product
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={isDeleting}
                onClick={confirmDeleteProduct}
                className="text-xs bg-rose-600 hover:bg-rose-700 border-rose-600 text-white"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                <span>Yes, Cut Product</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-xs text-neutral-400 font-serif">
          Loading products &amp; inventory control...
        </div>
      }
    >
      <AdminProductsContent />
    </Suspense>
  );
}
