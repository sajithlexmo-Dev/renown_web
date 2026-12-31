'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Building2,
  FolderPlus,
  Plus,
  Upload,
  Trash2,
  Pencil,
  Save,
  X,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  BedDouble,
  Bath,
  Sofa,
  Car,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { ProjectCategory, ProjectRecord } from '@/lib/projectsDb';
import { useAuth } from '@/components/AuthProvider';
import { useAdminSearch } from '@/components/AdminShell';

const FLOOR_LEVEL_PRESETS = ['Ground Floor', 'First Floor', 'Upper Floor'];

export default function AdminProjectsPage() {
  const { authHeaders } = useAuth();
  const { searchQuery } = useAdminSearch();

  const [categories, setCategories] = useState<ProjectCategory[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Category creator state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [creatingCat, setCreatingCat] = useState(false);

  // Project create / edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [projectCode, setProjectCode] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [floorPlanImages, setFloorPlanImages] = useState<string[]>([]);
  const [floorPlanUrlInput, setFloorPlanUrlInput] = useState('');

  const [lotSize, setLotSize] = useState('');
  const [frontWidth, setFrontWidth] = useState('');
  const [length, setLength] = useState('');
  const [floorLevels, setFloorLevels] = useState(
    'Ground Floor · First Floor · Upper Floor'
  );
  const [houseArea, setHouseArea] = useState('');
  const [bedrooms, setBedrooms] = useState('4');
  const [bathrooms, setBathrooms] = useState('2');
  const [livingAreas, setLivingAreas] = useState('3');
  const [carport, setCarport] = useState('2');
  const [yearBuilt, setYearBuilt] = useState('2026');

  const [uploadingProjectImages, setUploadingProjectImages] = useState(false);
  const [uploadingPlanImages, setUploadingPlanImages] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // List controls
  const [filterCategory, setFilterCategory] = useState('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setErrorMsg('');
    setTimeout(() => setStatusMsg(''), 4000);
  };

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      try {
        const res = await fetch('/api/projects', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to load projects database');
        const data = await res.json();
        if (!active) return;
        const cats: ProjectCategory[] = Array.isArray(data.categories)
          ? data.categories
          : [];
        const projs: ProjectRecord[] = Array.isArray(data.projects)
          ? data.projects
          : [];
        setCategories(cats);
        setProjects(projs);
        setCategory((prev) => prev || (cats[0]?.name ?? 'Double Storey'));
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to load projects'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  const resetForm = (defaultCat?: string) => {
    setEditingId(null);
    setTitle('');
    setProjectCode('');
    setCategory(defaultCat || categories[0]?.name || '');
    setDescription('');
    setImages([]);
    setImageUrlInput('');
    setFloorPlanImages([]);
    setFloorPlanUrlInput('');
    setLotSize('');
    setFrontWidth('');
    setLength('');
    setFloorLevels('Ground Floor · First Floor · Upper Floor');
    setHouseArea('');
    setBedrooms('4');
    setBathrooms('2');
    setLivingAreas('3');
    setCarport('2');
    setYearBuilt('2026');
  };

  const handleToggleFloorPreset = (preset: string) => {
    const activeLevels = floorLevels
      .split('·')
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = activeLevels.some(
      (lvl) => lvl.toLowerCase() === preset.toLowerCase()
    );
    const next = exists
      ? activeLevels.filter((lvl) => lvl.toLowerCase() !== preset.toLowerCase())
      : [...activeLevels, preset];
    const ordered = FLOOR_LEVEL_PRESETS.filter((p) =>
      next.some((n) => n.toLowerCase() === p.toLowerCase())
    );
    const extras = next.filter(
      (n) =>
        !FLOOR_LEVEL_PRESETS.some(
          (p) => p.toLowerCase() === n.toLowerCase()
        )
    );
    setFloorLevels([...ordered, ...extras].join(' · '));
  };

  const handleUploadMultipleImages = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'project' | 'floorplan'
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      if (target === 'project') setUploadingProjectImages(true);
      else setUploadingPlanImages(true);
      setErrorMsg('');

      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append('images', file);
      });

      const res = await fetch('/api/projects/upload', {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders(),
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      const uploaded: string[] = Array.isArray(data.imageUrls)
        ? data.imageUrls
        : data.imageUrl
        ? [data.imageUrl]
        : [];

      if (target === 'project') {
        setImages((prev) => [...prev, ...uploaded]);
        showToast(`${uploaded.length} project image(s) uploaded.`);
      } else {
        setFloorPlanImages((prev) => [...prev, ...uploaded]);
        showToast(`${uploaded.length} floor plan image(s) uploaded.`);
      }
      e.target.value = '';
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      if (target === 'project') setUploadingProjectImages(false);
      else setUploadingPlanImages(false);
    }
  };

  const handleAddUrl = (target: 'project' | 'floorplan') => {
    const val = (
      target === 'project' ? imageUrlInput : floorPlanUrlInput
    ).trim();
    if (!val) return;
    if (target === 'project') {
      setImages((prev) => [...prev, val]);
      setImageUrlInput('');
    } else {
      setFloorPlanImages((prev) => [...prev, val]);
      setFloorPlanUrlInput('');
    }
  };

  const moveImage = (
    list: string[],
    setter: (next: string[]) => void,
    idx: number,
    dir: -1 | 1
  ) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const copy = [...list];
    const [item] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, item);
    setter(copy);
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    try {
      setCreatingCat(true);
      setErrorMsg('');
      const res = await fetch('/api/projects/categories', {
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
        `/api/projects/categories?id=${encodeURIComponent(catId)}`,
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
        err instanceof Error ? err.message : 'Failed to delete category'
      );
    }
  };

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !category || !description.trim() || images.length === 0) {
      setErrorMsg(
        'Please provide a project title, category, description, and at least one project image.'
      );
      return;
    }

    const payload = {
      ...(editingId ? { id: editingId } : {}),
      title: title.trim(),
      projectCode: (projectCode.trim() || title.trim()).trim(),
      category,
      description: description.trim(),
      images,
      floorPlanImages,
      lotSize: lotSize.trim(),
      frontWidth: frontWidth.trim(),
      length: length.trim(),
      floorLevels: floorLevels.trim() || 'Ground Floor',
      houseArea: houseArea.trim(),
      bedrooms: Number(bedrooms) || 0,
      bathrooms: Number(bathrooms) || 0,
      livingAreas: Number(livingAreas) || 0,
      carport: Number(carport) || 0,
      yearBuilt: yearBuilt.trim() || '2026',
    };

    try {
      setSubmitting(true);
      setErrorMsg('');
      const res = await fetch('/api/projects', {
        method: editingId ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save project');

      setProjects(data.db.projects);
      setCategories(data.db.categories);
      const savedTitle = data.project?.projectCode || title;
      resetForm(category);
      showToast(
        editingId
          ? `Project "${savedTitle}" updated in database.`
          : `Project "${savedTitle}" published to database.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save project'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = (proj: ProjectRecord) => {
    setEditingId(proj.id);
    setTitle(proj.title);
    setProjectCode(proj.projectCode);
    setCategory(proj.category);
    setDescription(proj.description);
    setImages(proj.images || []);
    setFloorPlanImages(proj.floorPlanImages || []);
    setLotSize(proj.lotSize);
    setFrontWidth(proj.frontWidth);
    setLength(proj.length);
    setFloorLevels(proj.floorLevels);
    setHouseArea(proj.houseArea);
    setBedrooms(String(proj.bedrooms));
    setBathrooms(String(proj.bathrooms));
    setLivingAreas(String(proj.livingAreas));
    setCarport(String(proj.carport));
    setYearBuilt(proj.yearBuilt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProject = async (id: string) => {
    try {
      setErrorMsg('');
      const res = await fetch(`/api/projects?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not delete project');

      setProjects(data.db.projects);
      setConfirmDeleteId(null);
      if (editingId === id) resetForm();
      showToast('Project deleted from database.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to delete project'
      );
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const visibleProjects = projects.filter((proj) => {
    const matchesCat =
      filterCategory === 'All' || proj.category === filterCategory;
    const matchesSearch =
      !q ||
      proj.title.toLowerCase().includes(q) ||
      proj.projectCode.toLowerCase().includes(q) ||
      proj.category.toLowerCase().includes(q) ||
      proj.description.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-5">
      {/* Page Header Card */}
      <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5969FF]">
            <Building2 className="w-4 h-4" />
            <span>Projects</span>
          </div>
          <h1 className="text-xl font-bold text-[#2E3148]">
            Projects & Specifications Manager
          </h1>
          <p className="text-xs text-[#7B7E9A]">
            Create project categories, upload multiple project & floor-plan
            images, and configure full architectural dimensions saved directly
            to the database.
          </p>
        </div>

        <Link
          href="/projects"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <span>View Projects Page</span>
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
        {/* LEFT COLUMN: Category Manager + Project Form */}
        <div className="xl:col-span-5 space-y-5">
          {/* 1. Category Manager */}
          <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 space-y-4 shadow-[0_1px_3px_rgba(18,22,40,0.04)]">
            <div className="flex items-center gap-2 pb-3 border-b border-[#ECECF4]">
              <FolderPlus className="w-4 h-4 text-[#5969FF]" />
              <h2 className="text-sm font-semibold text-[#2E3148]">
                Create & Manage Project Categories
              </h2>
            </div>

            <form onSubmit={handleCreateCategory} className="flex gap-2">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="e.g. Double Storey, Single Storey..."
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

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const count = projects.filter(
                  (p) => p.category === cat.name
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

          {/* 2. Add / Edit Project Form */}
          <form
            onSubmit={handleSubmitProject}
            className="bg-white rounded-xl border border-[#E6E6F2] p-5 space-y-4 shadow-[0_1px_3px_rgba(18,22,40,0.04)]"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#ECECF4]">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#5969FF]" />
                <h2 className="text-sm font-semibold text-[#2E3148]">
                  {editingId ? 'Edit Project' : 'Add New Project'}
                </h2>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={() => resetForm()}
                  className="text-xs font-medium text-[#6B6E8A] hover:text-[#2E3148] cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            {/* Title & Code */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#4B4F6B] mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. JDN DS 246"
                  className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4B4F6B] mb-1">
                  Project Code{' '}
                  <span className="font-normal text-[#7B7E9A]">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={projectCode}
                  onChange={(e) => setProjectCode(e.target.value)}
                  placeholder="Defaults to Title"
                  className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF]"
                />
              </div>
            </div>

            {/* Category & Year Built */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#4B4F6B] mb-1">
                  Category *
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

              <div>
                <label className="block text-xs font-semibold text-[#4B4F6B] mb-1">
                  Year Built *
                </label>
                <input
                  type="text"
                  required
                  value={yearBuilt}
                  onChange={(e) => setYearBuilt(e.target.value)}
                  placeholder="2026"
                  className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] tabular-nums focus:outline-none focus:border-[#5969FF]"
                />
              </div>
            </div>

            {/* Multiple Project Images */}
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-[#4B4F6B]">
                Project Images (Choose Multiple Images) *
              </label>

              <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-dashed border-[#5969FF] bg-[#F5F6FF] hover:bg-[#ECEEFF] text-xs font-semibold text-[#5969FF] cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                <span>
                  {uploadingProjectImages
                    ? 'Uploading Images...'
                    : 'Choose Multiple Project Images'}
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => handleUploadMultipleImages(e, 'project')}
                  className="hidden"
                />
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Or paste image path / URL and click Add"
                  className="flex-1 px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF]"
                />
                <button
                  type="button"
                  onClick={() => handleAddUrl('project')}
                  className="px-3 py-2 text-xs font-semibold text-[#2E3148] bg-[#EFEFF6] hover:bg-[#E4E4F2] rounded-lg cursor-pointer"
                >
                  Add
                </button>
              </div>

              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {images.map((img, idx) => (
                    <div
                      key={`${img}-${idx}`}
                      className="relative group rounded-lg overflow-hidden border border-[#E0E0EC] aspect-[4/3] bg-[#0E0C28]"
                    >
                      <img
                        src={img}
                        alt={`Project preview ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/60 text-[10px] font-semibold text-white tabular-nums">
                        {idx === 0 ? 'Cover' : `#${idx + 1}`}
                      </span>
                      <div className="absolute bottom-1 right-1 flex items-center gap-1">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              moveImage(images, setImages, idx, -1)
                            }
                            aria-label="Move image left"
                            className="p-1 rounded bg-black/65 text-white hover:bg-black cursor-pointer"
                          >
                            <ChevronLeft className="w-3 h-3" />
                          </button>
                        )}
                        {idx < images.length - 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              moveImage(images, setImages, idx, 1)
                            }
                            aria-label="Move image right"
                            className="p-1 rounded bg-black/65 text-white hover:bg-black cursor-pointer"
                          >
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setImages((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          aria-label="Remove image"
                          className="p-1 rounded bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Optional Floor Plan Carousel Images */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#4B4F6B]">
                Floor Plan Images (Details Carousel){' '}
                <span className="font-normal text-[#7B7E9A]">(Optional)</span>
              </label>

              <label className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-dashed border-[#C7C8E2] bg-[#F7F7FC] hover:bg-[#EFEFF9] text-xs font-medium text-[#4B4F6B] cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5 text-[#5969FF]" />
                <span>
                  {uploadingPlanImages
                    ? 'Uploading Floor Plans...'
                    : 'Choose Multiple Floor Plan Images'}
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => handleUploadMultipleImages(e, 'floorplan')}
                  className="hidden"
                />
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={floorPlanUrlInput}
                  onChange={(e) => setFloorPlanUrlInput(e.target.value)}
                  placeholder="Or paste floor plan URL"
                  className="flex-1 px-3 py-1.5 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF]"
                />
                <button
                  type="button"
                  onClick={() => handleAddUrl('floorplan')}
                  className="px-3 py-1.5 text-xs font-semibold text-[#2E3148] bg-[#EFEFF6] hover:bg-[#E4E4F2] rounded-lg cursor-pointer"
                >
                  Add
                </button>
              </div>

              {floorPlanImages.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {floorPlanImages.map((img, idx) => (
                    <div
                      key={`${img}-${idx}`}
                      className="relative w-20 aspect-[4/3] rounded-md overflow-hidden border border-[#E0E0EC] bg-white"
                    >
                      <img
                        src={img}
                        alt={`Floor plan ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFloorPlanImages((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        aria-label="Remove floor plan"
                        className="absolute top-0.5 right-0.5 p-0.5 rounded bg-rose-600 text-white cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Project Description */}
            <div>
              <label className="block text-xs font-semibold text-[#4B4F6B] mb-1">
                Project Description *
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Full architectural description for the project details page..."
                className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF]"
              />
            </div>

            {/* Dimensions */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-[#4B4F6B] mb-1">
                  Lot Size (m²)
                </label>
                <input
                  type="text"
                  value={lotSize}
                  onChange={(e) => setLotSize(e.target.value)}
                  placeholder="405"
                  className="w-full px-2.5 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] tabular-nums focus:outline-none focus:border-[#5969FF]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#4B4F6B] mb-1">
                  Front Width (m)
                </label>
                <input
                  type="text"
                  value={frontWidth}
                  onChange={(e) => setFrontWidth(e.target.value)}
                  placeholder="11.1"
                  className="w-full px-2.5 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] tabular-nums focus:outline-none focus:border-[#5969FF]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#4B4F6B] mb-1">
                  Length (m)
                </label>
                <input
                  type="text"
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                  placeholder="19.9"
                  className="w-full px-2.5 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] tabular-nums focus:outline-none focus:border-[#5969FF]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#4B4F6B] mb-1">
                  House Area (m²)
                </label>
                <input
                  type="text"
                  value={houseArea}
                  onChange={(e) => setHouseArea(e.target.value)}
                  placeholder="286"
                  className="w-full px-2.5 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] tabular-nums focus:outline-none focus:border-[#5969FF]"
                />
              </div>
            </div>

            {/* Floor Levels */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#4B4F6B]">
                Floor Levels
              </label>
              <div className="flex flex-wrap gap-1.5">
                {FLOOR_LEVEL_PRESETS.map((preset) => {
                  const active = floorLevels
                    .toLowerCase()
                    .includes(preset.toLowerCase());
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleToggleFloorPreset(preset)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#5969FF] text-white border-[#5969FF]'
                          : 'bg-[#F7F7FC] text-[#4B4F6B] border-[#E0E0EC] hover:border-[#5969FF]'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={floorLevels}
                onChange={(e) => setFloorLevels(e.target.value)}
                placeholder="Ground Floor · First Floor · Upper Floor"
                className="w-full px-3 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#5969FF]"
              />
            </div>

            {/* Rooms & Carport */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-[#4B4F6B] mb-1">
                  Bedrooms
                </label>
                <input
                  type="number"
                  min={0}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] tabular-nums focus:outline-none focus:border-[#5969FF]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#4B4F6B] mb-1">
                  Bathrooms
                </label>
                <input
                  type="number"
                  min={0}
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] tabular-nums focus:outline-none focus:border-[#5969FF]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#4B4F6B] mb-1">
                  Living Areas
                </label>
                <input
                  type="number"
                  min={0}
                  value={livingAreas}
                  onChange={(e) => setLivingAreas(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] tabular-nums focus:outline-none focus:border-[#5969FF]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#4B4F6B] mb-1">
                  Carport
                </label>
                <input
                  type="number"
                  min={0}
                  value={carport}
                  onChange={(e) => setCarport(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] tabular-nums focus:outline-none focus:border-[#5969FF]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={
                submitting || uploadingProjectImages || uploadingPlanImages
              }
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {editingId ? (
                <Save className="w-4 h-4" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>
                {submitting
                  ? 'Saving to Database...'
                  : editingId
                  ? 'Update Project in Database'
                  : 'Save Project to Database'}
              </span>
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: Saved Projects List */}
        <div className="xl:col-span-7">
          <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 space-y-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ECECF4] pb-4">
              <div>
                <h2 className="text-sm font-semibold text-[#2E3148]">
                  Published Projects ({visibleProjects.length})
                </h2>
                <p className="text-xs text-[#7B7E9A]">
                  Live on the public Projects showcase & detail pages.
                </p>
              </div>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                aria-label="Filter projects by category"
                className="px-3 py-1.5 text-xs font-semibold bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#5969FF]"
              >
                <option value="All">All Categories ({projects.length})</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="py-16 text-center text-xs text-[#7B7E9A]">
                Loading projects database...
              </div>
            ) : visibleProjects.length === 0 ? (
              <div className="py-16 text-center space-y-1.5">
                <p className="text-xs text-[#6B6E8A]">
                  No projects found matching your filter.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {visibleProjects.map((proj) => {
                  const isConfirming = confirmDeleteId === proj.id;
                  const coverImage =
                    proj.images[0] || '/images/hero_modern_exterior.jpg';

                  return (
                    <div
                      key={proj.id}
                      className="rounded-xl border border-[#E6E6F2] bg-[#FAFAFD] overflow-hidden flex flex-col justify-between"
                    >
                      <div className="relative aspect-[16/10] bg-[#0E0C28] overflow-hidden">
                        <img
                          src={coverImage}
                          alt={proj.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-black/60 text-white text-[10px] font-semibold">
                          {proj.category}
                        </span>
                        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/65 text-white text-[10px] font-semibold tabular-nums">
                          {proj.images.length} photo
                          {proj.images.length === 1 ? '' : 's'}
                        </span>
                      </div>

                      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-[#2E3148]">
                              {proj.projectCode}
                            </h3>
                            <span className="text-xs font-semibold text-[#5969FF] tabular-nums">
                              {proj.yearBuilt}
                            </span>
                          </div>
                          {proj.title !== proj.projectCode && (
                            <p className="text-xs font-medium text-[#4B4F6B]">
                              {proj.title}
                            </p>
                          )}
                          <p className="text-xs text-[#6B6E8A] line-clamp-2 leading-relaxed">
                            {proj.description}
                          </p>
                        </div>

                        {/* Quick Spec Strip */}
                        <div className="grid grid-cols-4 gap-1.5 py-2 border-y border-[#ECECF4] text-[11px] text-[#4B4F6B] tabular-nums">
                          <span className="flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5 text-[#5969FF]" />
                            {proj.bedrooms}
                          </span>
                          <span className="flex items-center gap-1">
                            <Bath className="w-3.5 h-3.5 text-[#5969FF]" />
                            {proj.bathrooms}
                          </span>
                          <span className="flex items-center gap-1">
                            <Sofa className="w-3.5 h-3.5 text-[#5969FF]" />
                            {proj.livingAreas}
                          </span>
                          <span className="flex items-center gap-1">
                            <Car className="w-3.5 h-3.5 text-[#5969FF]" />
                            {proj.carport}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#7B7E9A] tabular-nums">
                          <span>Lot: {proj.lotSize || '—'} m²</span>
                          <span>Area: {proj.houseArea || '—'} m²</span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEditing(proj)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#2E3148] bg-white hover:bg-[#EFEFF6] border border-[#DCDCE8] rounded-md transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>

                            <Link
                              href={`/projects/${proj.slug}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#5969FF] bg-white hover:bg-[#F5F6FF] border border-[#DCDCE8] rounded-md transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>View</span>
                            </Link>
                          </div>

                          {isConfirming ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteProject(proj.id)}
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
                              onClick={() => setConfirmDeleteId(proj.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rose-600 bg-white hover:bg-rose-50 border border-rose-200 rounded-md transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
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
