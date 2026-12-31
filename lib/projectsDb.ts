import fs from 'fs/promises';
import path from 'path';
import { getSupabaseServer, reportSupabaseFallback } from '@/lib/supabaseServer';

export interface ProjectCategory {
  id: string;
  name: string;
  createdAt: string;
}

export interface ProjectRecord {
  id: string;
  slug: string;
  title: string;
  projectCode: string;
  category: string;
  description: string;
  images: string[];
  floorPlanImages: string[];
  lotSize: string;
  frontWidth: string;
  length: string;
  floorLevels: string;
  houseArea: string;
  bedrooms: number;
  bathrooms: number;
  livingAreas: number;
  carport: number;
  yearBuilt: string;
  createdAt: string;
}

export interface ProjectsDatabase {
  categories: ProjectCategory[];
  projects: ProjectRecord[];
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'projects-db.json');

const DEFAULT_CATEGORIES: ProjectCategory[] = [
  {
    id: 'pcat-double-storey',
    name: 'Double Storey',
    createdAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'pcat-single-storey',
    name: 'Single Storey',
    createdAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'pcat-custom-homes',
    name: 'Custom Homes',
    createdAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'pcat-renovations',
    name: 'Renovations & Extensions',
    createdAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'pcat-commercial',
    name: 'Commercial',
    createdAt: '2025-01-01T00:00:00.000Z',
  },
];

const INITIAL_LOCAL_SEED: ProjectsDatabase = {
  categories: DEFAULT_CATEGORIES,
  projects: [
    {
      id: 'proj-rbd-ds-246',
      slug: 'rbd-ds-246',
      title: 'RBD DS 246',
      projectCode: 'RBD DS 246',
      category: 'Double Storey',
      description:
        'This double-storey residence is designed with expansive glazing to draw in abundant natural northern light throughout the day. It includes three living areas and four bedrooms, offering generous separation for families. A central gallery walkway connects indoor entertaining zones to the sheltered outdoor alfresco.',
      images: [
        '/images/hero_modern_exterior.jpg',
        '/images/gallery_luxury_skyline.jpg',
        '/images/process_step_04_handover.jpg',
      ],
      floorPlanImages: [
        '/images/process_step_02_design.jpg',
        '/images/service_visualisation_3d.jpg',
      ],
      lotSize: '405',
      frontWidth: '11.1',
      length: '19.9',
      floorLevels: 'Ground Floor · First Floor · Upper Floor',
      houseArea: '286',
      bedrooms: 4,
      bathrooms: 2,
      livingAreas: 3,
      carport: 2,
      yearBuilt: '2026',
      createdAt: '2026-01-10T00:00:00.000Z',
    },
    {
      id: 'proj-rbd-ss-198',
      slug: 'rbd-ss-198',
      title: 'RBD SS 198',
      projectCode: 'RBD SS 198',
      category: 'Single Storey',
      description:
        'A light-filled single-storey courtyard home crafted for South Australian suburban blocks. Featuring a raked living ceiling, butler pantry, private master wing, and passive solar shading for year-round thermal comfort.',
      images: [
        '/images/hero_pavilion_courtyard.jpg',
        '/images/gallery_urban_zen.jpg',
        '/images/gallery_bohemian_rhapsody.jpg',
      ],
      floorPlanImages: ['/images/service_visualisation_3d.jpg'],
      lotSize: '450',
      frontWidth: '15.0',
      length: '30.0',
      floorLevels: 'Ground Floor',
      houseArea: '214',
      bedrooms: 3,
      bathrooms: 2,
      livingAreas: 2,
      carport: 2,
      yearBuilt: '2025',
      createdAt: '2025-11-15T00:00:00.000Z',
    },
  ],
};

export function createProjectSlug(raw: string): string {
  const base = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `project-${Date.now()}`;
}

function normalizeStringArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      return val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function mapSupabaseProjectRow(row: Record<string, unknown>): ProjectRecord {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    projectCode: String(row.project_code || row.title),
    category: String(row.category),
    description: String(row.description || ''),
    images: normalizeStringArray(row.images),
    floorPlanImages: normalizeStringArray(row.floor_plan_images),
    lotSize: String(row.lot_size ?? ''),
    frontWidth: String(row.front_width ?? ''),
    length: String(row.length ?? ''),
    floorLevels: String(row.floor_levels ?? 'Ground Floor'),
    houseArea: String(row.house_area ?? ''),
    bedrooms: Number(row.bedrooms ?? 0),
    bathrooms: Number(row.bathrooms ?? 0),
    livingAreas: Number(row.living_areas ?? 0),
    carport: Number(row.carport ?? 0),
    yearBuilt: String(row.year_built ?? ''),
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

async function ensureLocalDbExists(): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(
      DB_PATH,
      JSON.stringify(INITIAL_LOCAL_SEED, null, 2),
      'utf-8'
    );
  }
}

async function readLocalProjectsDb(): Promise<ProjectsDatabase> {
  await ensureLocalDbExists();
  const raw = await fs.readFile(DB_PATH, 'utf-8');
  try {
    const parsed = JSON.parse(raw) as ProjectsDatabase;
    return {
      categories: Array.isArray(parsed.categories)
        ? parsed.categories
        : DEFAULT_CATEGORIES,
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
    };
  } catch {
    await fs.writeFile(
      DB_PATH,
      JSON.stringify(INITIAL_LOCAL_SEED, null, 2),
      'utf-8'
    );
    return INITIAL_LOCAL_SEED;
  }
}

async function writeLocalProjectsDb(data: ProjectsDatabase): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  const tempPath = `${DB_PATH}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  await fs.rename(tempPath, DB_PATH);
}

export async function readProjectsDb(): Promise<ProjectsDatabase> {
  const supabase = getSupabaseServer();
  if (!supabase) {
    return readLocalProjectsDb();
  }

  const [catRes, projRes] = await Promise.all([
    supabase
      .from('project_categories')
      .select('*')
      .order('created_at', { ascending: true }),
    supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false }),
  ]);

  if (catRes.error || projRes.error) {
    reportSupabaseFallback(
      'projects read',
      catRes.error?.message || projRes.error?.message
    );
    return readLocalProjectsDb();
  }

  const categories: ProjectCategory[] = (catRes.data || []).map((row) => ({
    id: String(row.id),
    name: String(row.name),
    createdAt: String(row.created_at),
  }));

  const projects: ProjectRecord[] = (projRes.data || []).map((row) =>
    mapSupabaseProjectRow(row as Record<string, unknown>)
  );

  return { categories, projects };
}

export async function getProjectBySlug(
  slug: string
): Promise<ProjectRecord | null> {
  const clean = slug.trim().toLowerCase();
  const supabase = getSupabaseServer();
  if (supabase) {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('slug', clean)
      .maybeSingle();

    if (!error) {
      return data
        ? mapSupabaseProjectRow(data as Record<string, unknown>)
        : null;
    }
    reportSupabaseFallback('getProjectBySlug', error.message);
  }

  const db = await readLocalProjectsDb();
  return (
    db.projects.find((p) => p.slug.toLowerCase() === clean) || null
  );
}

export async function insertProject(
  project: ProjectRecord
): Promise<ProjectsDatabase> {
  const supabase = getSupabaseServer();
  if (supabase) {
    await supabase.from('project_categories').upsert(
      {
        id: `pcat-${createProjectSlug(project.category)}`,
        name: project.category,
        created_at: new Date().toISOString(),
      },
      { onConflict: 'name', ignoreDuplicates: true }
    );

    const { error } = await supabase.from('projects').insert({
      id: project.id,
      slug: project.slug,
      title: project.title,
      project_code: project.projectCode,
      category: project.category,
      description: project.description,
      images: project.images,
      floor_plan_images: project.floorPlanImages,
      lot_size: project.lotSize,
      front_width: project.frontWidth,
      length: project.length,
      floor_levels: project.floorLevels,
      house_area: project.houseArea,
      bedrooms: project.bedrooms,
      bathrooms: project.bathrooms,
      living_areas: project.livingAreas,
      carport: project.carport,
      year_built: project.yearBuilt,
      created_at: project.createdAt,
    });

    if (!error) {
      return readProjectsDb();
    }
    reportSupabaseFallback('insertProject', error.message);
  }

  const db = await readLocalProjectsDb();
  if (
    !db.categories.some(
      (c) => c.name.toLowerCase() === project.category.toLowerCase()
    )
  ) {
    db.categories.push({
      id: `pcat-${Date.now()}`,
      name: project.category,
      createdAt: new Date().toISOString(),
    });
  }
  db.projects.unshift(project);
  await writeLocalProjectsDb(db);
  return db;
}

export async function updateProject(
  id: string,
  patch: Partial<Omit<ProjectRecord, 'id' | 'createdAt'>>
): Promise<{ project: ProjectRecord | null; db: ProjectsDatabase }> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const updatePayload: Record<string, unknown> = {};
    if (patch.slug !== undefined) updatePayload.slug = patch.slug;
    if (patch.title !== undefined) updatePayload.title = patch.title;
    if (patch.projectCode !== undefined)
      updatePayload.project_code = patch.projectCode;
    if (patch.category !== undefined) updatePayload.category = patch.category;
    if (patch.description !== undefined)
      updatePayload.description = patch.description;
    if (patch.images !== undefined) updatePayload.images = patch.images;
    if (patch.floorPlanImages !== undefined)
      updatePayload.floor_plan_images = patch.floorPlanImages;
    if (patch.lotSize !== undefined) updatePayload.lot_size = patch.lotSize;
    if (patch.frontWidth !== undefined)
      updatePayload.front_width = patch.frontWidth;
    if (patch.length !== undefined) updatePayload.length = patch.length;
    if (patch.floorLevels !== undefined)
      updatePayload.floor_levels = patch.floorLevels;
    if (patch.houseArea !== undefined)
      updatePayload.house_area = patch.houseArea;
    if (patch.bedrooms !== undefined) updatePayload.bedrooms = patch.bedrooms;
    if (patch.bathrooms !== undefined)
      updatePayload.bathrooms = patch.bathrooms;
    if (patch.livingAreas !== undefined)
      updatePayload.living_areas = patch.livingAreas;
    if (patch.carport !== undefined) updatePayload.carport = patch.carport;
    if (patch.yearBuilt !== undefined)
      updatePayload.year_built = patch.yearBuilt;

    const { data, error } = await supabase
      .from('projects')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (!error) {
      const db = await readProjectsDb();
      return {
        project: data
          ? mapSupabaseProjectRow(data as Record<string, unknown>)
          : null,
        db,
      };
    }
    reportSupabaseFallback('updateProject', error.message);
  }

  const db = await readLocalProjectsDb();
  const idx = db.projects.findIndex((p) => p.id === id);
  if (idx === -1) return { project: null, db };
  const updated: ProjectRecord = { ...db.projects[idx], ...patch };
  db.projects[idx] = updated;
  await writeLocalProjectsDb(db);
  return { project: updated, db };
}

export async function removeProject(
  id: string
): Promise<{ deleted: boolean; db: ProjectsDatabase }> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { data, error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id)
      .select('id');
    if (!error) {
      return {
        deleted: Boolean(data && data.length > 0),
        db: await readProjectsDb(),
      };
    }
    reportSupabaseFallback('removeProject', error.message);
  }

  const db = await readLocalProjectsDb();
  const prevLen = db.projects.length;
  db.projects = db.projects.filter((p) => p.id !== id);
  if (db.projects.length === prevLen) return { deleted: false, db };
  await writeLocalProjectsDb(db);
  return { deleted: true, db };
}

export async function insertProjectCategory(
  category: ProjectCategory
): Promise<{ duplicate: boolean; db: ProjectsDatabase }> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { data: existing } = await supabase
      .from('project_categories')
      .select('id, name');
    const isDup = (existing || []).some(
      (c) => String(c.name).toLowerCase() === category.name.toLowerCase()
    );
    if (isDup) {
      return { duplicate: true, db: await readProjectsDb() };
    }

    const { error } = await supabase.from('project_categories').insert({
      id: category.id,
      name: category.name,
      created_at: category.createdAt,
    });
    if (!error) {
      return { duplicate: false, db: await readProjectsDb() };
    }
    reportSupabaseFallback('insertProjectCategory', error.message);
  }

  const db = await readLocalProjectsDb();
  if (
    db.categories.some(
      (c) => c.name.toLowerCase() === category.name.toLowerCase()
    )
  ) {
    return { duplicate: true, db };
  }
  db.categories.push(category);
  await writeLocalProjectsDb(db);
  return { duplicate: false, db };
}

export async function removeProjectCategory(
  id: string
): Promise<{ deleted: boolean; db: ProjectsDatabase }> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { data, error } = await supabase
      .from('project_categories')
      .delete()
      .eq('id', id)
      .select('id');
    if (!error) {
      return {
        deleted: Boolean(data && data.length > 0),
        db: await readProjectsDb(),
      };
    }
    reportSupabaseFallback('removeProjectCategory', error.message);
  }

  const db = await readLocalProjectsDb();
  const prevLen = db.categories.length;
  db.categories = db.categories.filter((c) => c.id !== id);
  if (db.categories.length === prevLen) return { deleted: false, db };
  await writeLocalProjectsDb(db);
  return { deleted: true, db };
}
