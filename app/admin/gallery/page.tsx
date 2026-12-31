'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Plus,
  Trash2,
  Upload,
  FolderPlus,
  ImageIcon,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Pencil,
  Save,
  X,
  Images,
} from 'lucide-react';
import type { GalleryCategory, GalleryItem } from '@/lib/galleryDb';
import { useAuth } from '@/components/AuthProvider';
import { useAdminSearch } from '@/components/AdminShell';

export default function AdminGalleryPage() {
  const { authHeaders } = useAuth();
  const { searchQuery } = useAdminSearch();
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Category creation state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [creatingCat, setCreatingCat] = useState(false);

  // Add item form state
  const [headline, setHeadline] = useState('');
  const [description, setDescription] = useState('');
  const [year, setYear] = useState('2025');
  const [category, setCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submittingItem, setSubmittingItem] = useState(false);

  // Filter & edit state
  const [filterCategory, setFilterCategory] = useState('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editHeadline, setEditHeadline] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editYear, setEditYear] = useState('');

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setErrorMsg('');
    setTimeout(() => setStatusMsg(''), 4000);
  };

  useEffect(() => {
    let active = true;

    async function loadInitialGallery() {
      try {
        const res = await fetch('/api/gallery', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to fetch gallery database');
        const data = await res.json();
        if (!active) return;
        setCategories(data.categories || []);
        setItems(data.items || []);
        setCategory(
          (prev) => prev || (data.categories?.[0]?.name ?? 'Residential')
        );
      } catch (err) {
        if (!active) return;
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to load gallery'
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadInitialGallery();
    return () => {
      active = false;
    };
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      setErrorMsg('');
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch('/api/gallery/upload', {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders(),
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      setImageUrl(data.imageUrl);
      showToast('Image uploaded and ready to publish.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    try {
      setCreatingCat(true);
      setErrorMsg('');
      const res = await fetch('/api/gallery/categories', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ name: newCategoryName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not create category');

      setCategories(data.db.categories);
      setCategory(data.category.name);
      setNewCategoryName('');
      showToast(`Category "${data.category.name}" created.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to create category'
      );
    } finally {
      setCreatingCat(false);
    }
  };

  const handleDeleteCategory = async (catId: string, catName: string) => {
    try {
      setErrorMsg('');
      const res = await fetch(
        `/api/gallery/categories?id=${encodeURIComponent(catId)}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: authHeaders(),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not delete category');

      setCategories(data.db.categories);
      if (category === catName && data.db.categories.length > 0) {
        setCategory(data.db.categories[0].name);
      }
      showToast(`Category "${catName}" removed.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to remove category'
      );
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !headline.trim() ||
      !description.trim() ||
      !category ||
      !imageUrl.trim()
    ) {
      setErrorMsg(
        'Please upload or provide an image, headline, description, and category.'
      );
      return;
    }

    try {
      setSubmittingItem(true);
      setErrorMsg('');
      const res = await fetch('/api/gallery', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          headline: headline.trim(),
          description: description.trim(),
          year: year.trim() || '2025',
          category,
          imageUrl: imageUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not add gallery item');

      setItems(data.db.items);
      setCategories(data.db.categories);
      setHeadline('');
      setDescription('');
      setYear('2025');
      setImageUrl('');
      showToast(`"${data.item.headline}" added to Our Gallery.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save gallery image'
      );
    } finally {
      setSubmittingItem(false);
    }
  };

  const handleAssignCategory = async (itemId: string, newCat: string) => {
    try {
      setErrorMsg('');
      const res = await fetch('/api/gallery', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ id: itemId, category: newCat }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update category');

      setItems(data.db.items);
      showToast(`Assigned to "${newCat}".`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to reassign category'
      );
    }
  };

  const startEditing = (item: GalleryItem) => {
    setEditingId(item.id);
    setEditHeadline(item.headline);
    setEditDescription(item.description);
    setEditYear(item.year);
  };

  const handleSaveEdit = async (itemId: string) => {
    try {
      setErrorMsg('');
      const res = await fetch('/api/gallery', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          id: itemId,
          headline: editHeadline,
          description: editDescription,
          year: editYear,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update item');

      setItems(data.db.items);
      setEditingId(null);
      showToast('Gallery project updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save edits');
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    try {
      setErrorMsg('');
      const res = await fetch(`/api/gallery?id=${encodeURIComponent(itemId)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete image');

      setItems(data.db.items);
      setConfirmDeleteId(null);
      showToast('Gallery image deleted.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete item');
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const visibleItems = items.filter((item) => {
    const matchesCat =
      filterCategory === 'All' || item.category === filterCategory;
    const matchesSearch =
      !q ||
      item.headline.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.year.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-5">
      {/* Page Title Card */}
      <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5969FF]">
            <Images className="w-4 h-4" />
            <span>Our Gallery</span>
          </div>
          <h1 className="text-xl font-bold text-[#2E3148]">
            Gallery & Categories Manager
          </h1>
          <p className="text-xs text-[#7B7E9A]">
            Upload project photos, create categories, assign items, and manage
            the homepage Our Gallery carousel.
          </p>
        </div>

        <Link
          href="/#our-gallery"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <span>View Live Gallery</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Feedback Alerts */}
      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main 2-Column Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Category Creator + Add Image Form */}
        <div className="xl:col-span-5 space-y-5">
          {/* 1. Create Category Card */}
          <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 space-y-4 shadow-[0_1px_3px_rgba(18,22,40,0.04)]">
            <div className="flex items-center gap-2 pb-3 border-b border-[#ECECF4]">
              <FolderPlus className="w-4 h-4 text-[#5969FF]" />
              <h2 className="text-sm font-semibold text-[#2E3148]">
                Create & Manage Categories
              </h2>
            </div>

            <form onSubmit={handleCreateCategory} className="flex gap-2">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="e.g. Coastal Homes, Multi-Res..."
                className="flex-1 px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF]"
              />
              <button
                type="submit"
                disabled={creatingCat || !newCategoryName.trim()}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create</span>
              </button>
            </form>

            <div className="space-y-2 pt-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7B7E9A] block">
                Active Categories ({categories.length})
              </span>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const count = items.filter(
                    (i) => i.category === cat.name
                  ).length;
                  return (
                    <div
                      key={cat.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F3F3FA] border border-[#E6E6F2] text-xs font-medium text-[#2E3148]"
                    >
                      <span>{cat.name}</span>
                      <span className="text-[10px] text-[#7B7E9A] tabular-nums">
                        ({count})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id, cat.name)}
                        title={`Delete ${cat.name} category`}
                        className="text-[#9A9BB3] hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. Add Project Gallery Image Form */}
          <form
            onSubmit={handleAddItem}
            className="bg-white rounded-xl border border-[#E6E6F2] p-5 space-y-4 shadow-[0_1px_3px_rgba(18,22,40,0.04)]"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-[#ECECF4]">
              <ImageIcon className="w-4 h-4 text-[#5969FF]" />
              <h2 className="text-sm font-semibold text-[#2E3148]">
                Add Project Gallery Image
              </h2>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-[#4B4F6B]">
                Project Image *
              </label>

              <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-dashed border-[#5969FF] bg-[#F5F6FF] hover:bg-[#ECEEFF] text-xs font-semibold text-[#5969FF] cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                <span>
                  {uploadingImage ? 'Uploading...' : 'Upload Image File'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <div>
                <span className="text-[11px] text-[#7B7E9A] block mb-1">
                  Or enter image path / URL:
                </span>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/images/hero_modern_exterior.jpg"
                  className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF]"
                />
              </div>

              {imageUrl && (
                <div className="relative w-36 aspect-[3/4] rounded-lg overflow-hidden border border-[#E6E6F2] bg-[#0E0C28]">
                  <img
                    src={imageUrl}
                    alt="Gallery preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {category && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/50 text-white text-[10px] font-semibold">
                      {category}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4B4F6B] mb-1">
                Headline *
              </label>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Adelaide Hills Pavilion"
                className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4B4F6B] mb-1">
                Description *
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short architectural description shown below the card image..."
                className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#4B4F6B] mb-1">
                  Year *
                </label>
                <input
                  type="text"
                  required
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="2025"
                  className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] tabular-nums focus:outline-none focus:border-[#5969FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4B4F6B] mb-1">
                  Assign Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#5969FF]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingItem || uploadingImage}
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>
                {submittingItem
                  ? 'Saving to Database...'
                  : 'Add Image to Gallery'}
              </span>
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: Saved Gallery Items Grid */}
        <div className="xl:col-span-7">
          <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 space-y-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ECECF4] pb-4">
              <div>
                <h2 className="text-sm font-semibold text-[#2E3148]">
                  Published Gallery Projects ({visibleItems.length})
                </h2>
                <p className="text-xs text-[#7B7E9A]">
                  Reassign categories directly or edit/delete projects.
                </p>
              </div>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                aria-label="Filter gallery items by category"
                className="px-3 py-1.5 text-xs font-semibold bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#5969FF]"
              >
                <option value="All">All Categories ({items.length})</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="py-16 text-center text-xs text-[#7B7E9A]">
                Loading gallery database...
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="py-16 text-center space-y-1.5">
                <p className="text-xs text-[#6B6E8A]">
                  No gallery items found matching your filter.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {visibleItems.map((item) => {
                  const isEditing = editingId === item.id;
                  const isConfirmingDelete = confirmDeleteId === item.id;

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#E6E6F2] bg-[#FAFAFD] overflow-hidden flex flex-col justify-between"
                    >
                      <div className="relative aspect-[4/3] bg-[#0E0C28] overflow-hidden">
                        <img
                          src={item.imageUrl}
                          alt={item.headline}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-black/60 text-white text-[10px] font-semibold">
                          {item.category}
                        </span>
                      </div>

                      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                        {isEditing ? (
                          <div className="space-y-2.5">
                            <input
                              type="text"
                              value={editHeadline}
                              onChange={(e) => setEditHeadline(e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs font-bold bg-white border border-[#DCDCE8] rounded-md"
                            />
                            <textarea
                              rows={3}
                              value={editDescription}
                              onChange={(e) =>
                                setEditDescription(e.target.value)
                              }
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DCDCE8] rounded-md"
                            />
                            <input
                              type="text"
                              value={editYear}
                              onChange={(e) => setEditYear(e.target.value)}
                              className="w-24 px-2.5 py-1.5 text-xs bg-white border border-[#DCDCE8] rounded-md tabular-nums"
                            />
                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(item.id)}
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-[#5969FF] rounded-md flex items-center gap-1 cursor-pointer"
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Save</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="px-3 py-1.5 text-xs font-semibold text-[#6B6E8A] bg-white border border-[#DCDCE8] rounded-md cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="text-sm font-bold text-[#2E3148] leading-snug">
                                {item.headline}
                              </h3>
                              <span className="text-xs font-semibold text-[#5969FF] tabular-nums shrink-0">
                                {item.year}
                              </span>
                            </div>
                            <p className="text-xs text-[#6B6E8A] leading-relaxed line-clamp-3">
                              {item.description}
                            </p>
                          </div>
                        )}

                        <div className="pt-3 border-t border-[#ECECF4] space-y-2.5">
                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#7B7E9A] mb-1">
                              Assign Category
                            </label>
                            <select
                              value={item.category}
                              onChange={(e) =>
                                handleAssignCategory(item.id, e.target.value)
                              }
                              className="w-full px-2.5 py-1.5 text-xs font-medium bg-white border border-[#DCDCE8] rounded-md text-[#2E3148] focus:outline-none focus:border-[#5969FF]"
                            >
                              {categories.map((c) => (
                                <option key={c.id} value={c.name}>
                                  {c.name}
                                </option>
                              ))}
                              {!categories.some(
                                (c) => c.name === item.category
                              ) && (
                                <option value={item.category}>
                                  {item.category}
                                </option>
                              )}
                            </select>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => startEditing(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#2E3148] bg-white hover:bg-[#EFEFF6] border border-[#DCDCE8] rounded-md transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>

                            {isConfirmingDelete ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteItem(item.id)}
                                  className="px-2.5 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-md cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1.5 text-xs text-[#6B6E8A] hover:text-[#2E3148] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rose-600 bg-white hover:bg-rose-50 border border-rose-200 rounded-md transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
