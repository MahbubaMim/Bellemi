"use client";

import React, { useEffect, useState } from "react";
import {
  Layers,
  Plus,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  FolderTree,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { CategoryItem } from "@/lib/categories";

export default function AdminCategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDescription, setCatDescription] = useState("");
  const [catImage, setCatImage] = useState("");
  const [parentId, setParentId] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/categories");
      const data = await res.json();
      if (data.categories) {
        setCategories(data.categories);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openAddModal = (pId = "") => {
    setEditingCategory(null);
    setParentId(pId);
    setCatName("");
    setCatSlug("");
    setCatDescription("");
    setCatImage("");
    setIsModalOpen(true);
  };

  const openEditModal = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setParentId("");
    setCatName(cat.name);
    setCatSlug(cat.slug);
    setCatDescription(cat.description || "");
    setCatImage(cat.image || "");
    setIsModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const payload = {
      name: catName,
      slug: catSlug || catName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      description: catDescription || undefined,
      image: catImage || undefined,
      parentId: parentId || undefined,
    };

    try {
      const url = editingCategory
        ? `/api/admin/categories/${editingCategory.id}`
        : "/api/admin/categories";
      const method = editingCategory ? "PUT" : "POST";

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
          message: data.error || "Could not save category.",
        });
        return;
      }

      showToast({
        type: "success",
        title: "Category Saved",
        message: `Category "${catName}" has been updated.`,
      });
      setIsModalOpen(false);
      loadCategories();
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

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast({
          type: "info",
          title: "Category Deleted",
          message: `"${name}" removed.`,
        });
        loadCategories();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    const newIdx = direction === "up" ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= categories.length) return;

    const list = [...categories];
    const [moved] = list.splice(index, 1);
    list.splice(newIdx, 0, moved);

    setCategories(list);

    try {
      await fetch("/api/admin/categories/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: list.map((c) => c.id) }),
      });
      showToast({
        type: "success",
        title: "Order Updated",
        message: "Category sort order re-sequenced.",
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 md:p-10 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-brand-rose/20 gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-brand-champagne font-bold block mb-1">
            Dynamic Navigation Taxonomy
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-brand-plum">
            Categories &amp; Subcategories
          </h1>
          <p className="text-xs text-brand-mauve mt-1">
            Reorder the mega-menu, add custom collections, and manage child categories dynamically.
          </p>
        </div>

        <Button onClick={() => openAddModal()} variant="primary" size="sm" className="text-xs">
          <Plus className="h-3.5 w-3.5 mr-1" />
          <span>Add Root Category</span>
        </Button>
      </div>

      {/* Categories Tree List */}
      <div className="space-y-4">
        {loading ? (
          <Card className="p-12 text-center text-brand-mauve font-serif text-xs">
            Loading categories structure...
          </Card>
        ) : (
          categories.map((cat, idx) => (
            <Card key={cat.id} className="p-5 space-y-3 border border-brand-rose/25">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {/* Reorder Buttons */}
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => handleMoveOrder(idx, "up")}
                      disabled={idx === 0}
                      className="p-1 rounded text-brand-mauve hover:text-brand-plum hover:bg-brand-blush disabled:opacity-20"
                      title="Move Up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleMoveOrder(idx, "down")}
                      disabled={idx === categories.length - 1}
                      className="p-1 rounded text-brand-mauve hover:text-brand-plum hover:bg-brand-blush disabled:opacity-20"
                      title="Move Down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {cat.image && (
                    <div className="h-12 w-12 rounded-lg bg-brand-blush/60 overflow-hidden shrink-0 border border-brand-rose/20">
                      <img src={cat.image} alt={cat.name} className="h-full w-full object-cover" />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-serif text-base font-semibold text-brand-plum">
                        {cat.name}
                      </h4>
                      <span className="font-mono text-[10px] text-brand-mauve">
                        /{cat.slug}
                      </span>
                    </div>
                    {cat.description && (
                      <p className="text-xs text-brand-mauve mt-0.5 line-clamp-1">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => openAddModal(cat.id)}
                    variant="outline"
                    size="sm"
                    className="text-[11px] px-2 py-1 h-7 text-brand-plum"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    <span>Add Subcategory</span>
                  </Button>

                  <button
                    onClick={() => openEditModal(cat)}
                    className="p-1.5 rounded-lg border border-brand-rose/25 text-brand-plum hover:bg-brand-blush/40 transition-colors"
                    title="Edit category"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>

                  <button
                    onClick={() => handleDeleteCategory(cat.id, cat.name)}
                    className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete category"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Subcategories pills */}
              {cat.subcategories && cat.subcategories.length > 0 && (
                <div className="pt-3 border-t border-brand-blush/60 flex flex-wrap gap-2 text-xs">
                  {cat.subcategories.map((sub, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-2.5 py-1 rounded-xl bg-brand-blush/40 border border-brand-rose/15 text-brand-plum flex items-center gap-1.5"
                    >
                      <ChevronRight className="h-3 w-3 text-brand-champagne" />
                      <span>{sub.name}</span>
                      {sub.badge && (
                        <span className="text-[9px] bg-brand-champagne/20 text-brand-champagne px-1 rounded font-bold">
                          {sub.badge}
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))
        )}
      </div>

      {/* Modal: Add / Edit Category */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          editingCategory
            ? "Edit Category"
            : parentId
            ? "Add Child Subcategory"
            : "Add Root Category"
        }
      >
        <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
          <Input
            label="Category Title"
            required
            placeholder="e.g. Pure Leather Bags"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
          />

          <Input
            label="URL Slug"
            placeholder="e.g. pure-leather-bags"
            value={catSlug}
            onChange={(e) => setCatSlug(e.target.value)}
          />

          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-brand-plum mb-1">
              Short Editorial Description
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Handcrafted original leather bags with gold hardware..."
              value={catDescription}
              onChange={(e) => setCatDescription(e.target.value)}
              className="w-full rounded-xl border border-brand-rose/40 bg-white p-2.5 text-xs text-brand-plum focus:border-brand-champagne focus:outline-none"
            />
          </div>

          <Input
            label="Banner / Thumbnail Image URL"
            type="url"
            placeholder="https://images.unsplash.com/..."
            value={catImage}
            onChange={(e) => setCatImage(e.target.value)}
          />

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSaving}
              className="w-full text-xs font-semibold uppercase tracking-wider"
            >
              <span>{editingCategory ? "Save Category Changes" : "Create Category"}</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
