'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Plus,
  Trash2,
  Upload,
  Star,
  MessageSquareQuote,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Pencil,
  Save,
} from 'lucide-react';
import type { TestimonialItem } from '@/lib/testimonialsDb';
import { useAuth } from '@/components/AuthProvider';
import { useAdminSearch } from '@/components/AdminShell';

export default function AdminTestimonialsPage() {
  const { authHeaders } = useAuth();
  const { searchQuery } = useAdminSearch();
  const [items, setItems] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Add testimonial form state
  const [rating, setRating] = useState<number>(5);
  const [description, setDescription] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Filter & edit state
  const [filterRating, setFilterRating] = useState<string>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState<number>(5);
  const [editDescription, setEditDescription] = useState('');
  const [editName, setEditName] = useState('');
  const [editCompany, setEditCompany] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setErrorMsg('');
    setTimeout(() => setStatusMsg(''), 4000);
  };

  useEffect(() => {
    let active = true;

    async function loadTestimonials() {
      try {
        const res = await fetch('/api/testimonials', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to load testimonials database');
        const data = await res.json();
        if (!active) return;
        setItems(Array.isArray(data.items) ? data.items : []);
      } catch (err) {
        if (!active) return;
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to load testimonials'
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTestimonials();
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

      const res = await fetch('/api/testimonials/upload', {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders(),
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      setImageUrl(data.imageUrl);
      showToast('Client image uploaded and ready to publish.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !name.trim() || !imageUrl.trim()) {
      setErrorMsg(
        'Please provide a client image, rating (1–5), name, and testimonial description.'
      );
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg('');
      const res = await fetch('/api/testimonials', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          rating,
          description: description.trim(),
          name: name.trim(),
          company: company.trim(),
          imageUrl: imageUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save testimonial');

      setItems(data.items);
      setRating(5);
      setDescription('');
      setName('');
      setCompany('');
      setImageUrl('');
      showToast(`Testimonial from "${data.item.name}" published.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save testimonial'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = (item: TestimonialItem) => {
    setEditingId(item.id);
    setEditRating(item.rating);
    setEditDescription(item.description);
    setEditName(item.name);
    setEditCompany(item.company || '');
    setEditImageUrl(item.imageUrl);
  };

  const handleSaveEdit = async (itemId: string) => {
    if (!editDescription.trim() || !editName.trim() || !editImageUrl.trim()) {
      setErrorMsg('Name, description, and image URL cannot be empty.');
      return;
    }

    try {
      setErrorMsg('');
      const res = await fetch('/api/testimonials', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          id: itemId,
          rating: editRating,
          description: editDescription.trim(),
          name: editName.trim(),
          company: editCompany.trim(),
          imageUrl: editImageUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update testimonial');

      setItems(data.items);
      setEditingId(null);
      showToast('Testimonial updated.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to update testimonial'
      );
    }
  };

  const handleDelete = async (itemId: string) => {
    try {
      setErrorMsg('');
      const res = await fetch(
        `/api/testimonials?id=${encodeURIComponent(itemId)}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: authHeaders(),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete testimonial');

      setItems(data.items);
      setConfirmDeleteId(null);
      showToast('Testimonial deleted.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to delete testimonial'
      );
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const visibleItems = items.filter((item) => {
    const matchesRating =
      filterRating === 'All' || String(item.rating) === filterRating;
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      (item.company || '').toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesRating && matchesSearch;
  });

  const averageRating =
    items.length > 0
      ? items.reduce(
          (acc, item) =>
            acc + Math.min(5, Math.max(1, Number(item.rating) || 5)),
          0
        ) / items.length
      : 0;

  return (
    <div className="space-y-5">
      {/* Page Title Card */}
      <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5969FF]">
            <MessageSquareQuote className="w-4 h-4" />
            <span>Testimonials</span>
          </div>
          <h1 className="text-xl font-bold text-[#2E3148]">
            Client Testimonials Manager
          </h1>
          <p className="text-xs text-[#7B7E9A]">
            Add client testimonials with a 1–5 star rating, quote description,
            client name, optional company, and showcase image.
          </p>
        </div>

        <Link
          href="/#clients-say"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <span>View Live Carousel</span>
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
        {/* LEFT COLUMN: Create Testimonial Form */}
        <div className="xl:col-span-5">
          <form
            onSubmit={handleAddTestimonial}
            className="bg-white rounded-xl border border-[#E6E6F2] p-5 space-y-4 shadow-[0_1px_3px_rgba(18,22,40,0.04)]"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-[#ECECF4]">
              <MessageSquareQuote className="w-4 h-4 text-[#5969FF]" />
              <h2 className="text-sm font-semibold text-[#2E3148]">
                Add Client Testimonial
              </h2>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#4B4F6B]">
                Rating (1 – 5 Stars) *
              </label>
              <div className="flex items-center justify-between gap-4 p-2.5 rounded-lg bg-[#F7F7FC] border border-[#E0E0EC]">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => {
                    const active = value <= rating;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`Set rating to ${value} out of 5 stars`}
                        className="p-1 rounded hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 transition-colors ${
                            active
                              ? 'fill-[#F5A623] text-[#F5A623]'
                              : 'text-[#D4D4E4] hover:text-[#F5A623]/60'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs font-bold text-[#2E3148] tabular-nums">
                  {rating}.0 / 5
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4B4F6B] mb-1">
                Client Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Morgan Dufresne"
                className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4B4F6B] mb-1">
                Company / Role{' '}
                <span className="font-normal text-[#7B7E9A]">(Optional)</span>
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Company Owner, Adelaide Developments"
                className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4B4F6B] mb-1">
                Testimonial Description *
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share the client's quote or experience..."
                className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF]"
              />
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-[#4B4F6B]">
                Showcase Image *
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
                  placeholder="/images/service_project_coordination.jpg"
                  className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF]"
                />
              </div>

              {imageUrl && (
                <div className="relative w-full aspect-[4/3] max-w-[220px] rounded-lg overflow-hidden border border-[#E6E6F2] bg-[#0E0C28]">
                  <img
                    src={imageUrl}
                    alt="Testimonial preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || uploadingImage}
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>
                {submitting ? 'Saving Testimonial...' : 'Publish Testimonial'}
              </span>
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: Published Testimonials List */}
        <div className="xl:col-span-7">
          <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 space-y-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ECECF4] pb-4">
              <div className="space-y-0.5">
                <h2 className="text-sm font-semibold text-[#2E3148]">
                  Published Testimonials ({visibleItems.length})
                </h2>
                <div className="flex items-center gap-2 text-xs text-[#7B7E9A] tabular-nums">
                  <span>
                    Average Rating:{' '}
                    <strong className="text-[#2E3148]">
                      {averageRating.toFixed(2)} / 5
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{items.length} total reviews</span>
                </div>
              </div>

              <select
                value={filterRating}
                onChange={(e) => setFilterRating(e.target.value)}
                aria-label="Filter testimonials by star rating"
                className="px-3 py-1.5 text-xs font-semibold bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#5969FF]"
              >
                <option value="All">All Ratings ({items.length})</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
            </div>

            {loading ? (
              <div className="py-16 text-center text-xs text-[#7B7E9A]">
                Loading testimonials database...
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="py-16 text-center space-y-1.5">
                <p className="text-xs text-[#6B6E8A]">
                  No testimonials found matching your filter.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleItems.map((item) => {
                  const isEditing = editingId === item.id;
                  const isConfirmingDelete = confirmDeleteId === item.id;

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#E6E6F2] bg-[#FAFAFD] overflow-hidden grid grid-cols-1 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-4 relative aspect-[4/3] sm:aspect-auto sm:min-h-[175px] bg-[#0E0C28]">
                        <img
                          src={isEditing ? editImageUrl : item.imageUrl}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="sm:col-span-8 p-4 flex flex-col justify-between space-y-3">
                        {isEditing ? (
                          <div className="space-y-2.5">
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((value) => (
                                <button
                                  key={value}
                                  type="button"
                                  onClick={() => setEditRating(value)}
                                  className="p-0.5 cursor-pointer"
                                  aria-label={`Edit rating ${value} stars`}
                                >
                                  <Star
                                    className={`w-4 h-4 ${
                                      value <= editRating
                                        ? 'fill-[#F5A623] text-[#F5A623]'
                                        : 'text-[#D4D4E4]'
                                    }`}
                                  />
                                </button>
                              ))}
                              <span className="text-xs font-semibold text-[#2E3148] ml-2 tabular-nums">
                                {editRating}.0 / 5
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                placeholder="Client name"
                                className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#DCDCE8] rounded-md"
                              />
                              <input
                                type="text"
                                value={editCompany}
                                onChange={(e) => setEditCompany(e.target.value)}
                                placeholder="Optional company"
                                className="px-2.5 py-1.5 text-xs bg-white border border-[#DCDCE8] rounded-md"
                              />
                            </div>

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
                              value={editImageUrl}
                              onChange={(e) => setEditImageUrl(e.target.value)}
                              placeholder="Image URL"
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DCDCE8] rounded-md"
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
                          <>
                            <div className="space-y-2">
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-3.5 h-3.5 ${
                                      star <= item.rating
                                        ? 'fill-[#F5A623] text-[#F5A623]'
                                        : 'text-[#D4D4E4]'
                                    }`}
                                  />
                                ))}
                                <span className="ml-1.5 text-xs font-bold text-[#2E3148] tabular-nums">
                                  {item.rating}.0 / 5
                                </span>
                              </div>

                              <p className="text-xs text-[#2E3148] leading-relaxed">
                                &ldquo;{item.description}&rdquo;
                              </p>

                              <div>
                                <p className="text-xs font-bold text-[#2E3148]">
                                  {item.name}
                                </p>
                                {item.company && (
                                  <p className="text-[11px] text-[#7B7E9A]">
                                    {item.company}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="pt-2.5 border-t border-[#ECECF4] flex items-center justify-between gap-2">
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
                                    onClick={() => handleDelete(item.id)}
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
                          </>
                        )}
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
