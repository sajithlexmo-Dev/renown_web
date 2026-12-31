import fs from 'fs/promises';
import path from 'path';
import { getSupabaseServer, reportSupabaseFallback } from '@/lib/supabaseServer';

export interface GalleryCategory {
  id: string;
  name: string;
  createdAt: string;
}

export interface GalleryItem {
  id: string;
  headline: string;
  description: string;
  year: string;
  category: string;
  imageUrl: string;
  createdAt: string;
}

export interface GalleryDatabase {
  categories: GalleryCategory[];
  items: GalleryItem[];
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'gallery-db.json');

const SEED_DATA: GalleryDatabase = {
  categories: [
    { id: 'cat-residential', name: 'Residential', createdAt: '2025-01-01T00:00:00.000Z' },
    { id: 'cat-landscape', name: 'Landscape', createdAt: '2025-01-01T00:00:00.000Z' },
    { id: 'cat-single-home', name: 'Single Home', createdAt: '2025-01-01T00:00:00.000Z' },
    { id: 'cat-interiors', name: 'Interiors', createdAt: '2025-01-01T00:00:00.000Z' },
    { id: 'cat-commercial', name: 'Commercial', createdAt: '2025-01-01T00:00:00.000Z' },
    { id: 'cat-renovations', name: 'Renovations & Extensions', createdAt: '2025-01-01T00:00:00.000Z' },
  ],
  items: [
    {
      id: 'proj-industrial-elegance',
      headline: 'Industrial Elegance Condo',
      description:
        'Exposed board-formed concrete walls, warm American oak joinery, and blackened steel glazing engineered for luminous contemporary living.',
      year: '2025',
      category: 'Residential',
      imageUrl: '/images/gallery_industrial_condo.jpg',
      createdAt: '2025-02-10T00:00:00.000Z',
    },
    {
      id: 'proj-urban-zen',
      headline: 'Urban Zen Apartment',
      description:
        'An integrated indoor-outdoor courtyard sanctuary featuring serene neutral tones, natural limestone, and thoughtful daylight orientation.',
      year: '2025',
      category: 'Landscape',
      imageUrl: '/images/gallery_urban_zen.jpg',
      createdAt: '2025-02-11T00:00:00.000Z',
    },
    {
      id: 'proj-art-deco-revival',
      headline: 'Art Deco Revival',
      description:
        'Comprehensive heritage restoration and rear architectural pavilion honouring period curves with warm timber battens and bronze framing.',
      year: '2025',
      category: 'Single Home',
      imageUrl: '/images/gallery_art_deco.jpg',
      createdAt: '2025-02-12T00:00:00.000Z',
    },
    {
      id: 'proj-bohemian-rhapsody',
      headline: 'Bohemian Rhapsody',
      description:
        'Warm layered textures, bespoke chevron oak cabinetry, honed natural stone benchtops, and effortless open-plan spatial flow.',
      year: '2025',
      category: 'Interiors',
      imageUrl: '/images/gallery_bohemian_rhapsody.jpg',
      createdAt: '2025-02-13T00:00:00.000Z',
    },
    {
      id: 'proj-luxury-skyline',
      headline: 'Luxury Skyline',
      description:
        'A sunlit modern architectural showcase defined by sculptural plaster curves, floor-to-ceiling glazing, and clean proportional clarity.',
      year: '2025',
      category: 'Commercial',
      imageUrl: '/images/gallery_luxury_skyline.jpg',
      createdAt: '2025-02-14T00:00:00.000Z',
    },
  ],
};

async function ensureLocalDbExists(): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify(SEED_DATA, null, 2), 'utf-8');
  }
}

async function readLocalGalleryDb(): Promise<GalleryDatabase> {
  await ensureLocalDbExists();
  const raw = await fs.readFile(DB_PATH, 'utf-8');
  try {
    const parsed = JSON.parse(raw) as GalleryDatabase;
    return {
      categories: Array.isArray(parsed.categories) ? parsed.categories : SEED_DATA.categories,
      items: Array.isArray(parsed.items) ? parsed.items : SEED_DATA.items,
    };
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify(SEED_DATA, null, 2), 'utf-8');
    return SEED_DATA;
  }
}

async function writeLocalGalleryDb(data: GalleryDatabase): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  const tempPath = `${DB_PATH}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  await fs.rename(tempPath, DB_PATH);
}

export async function readGalleryDb(): Promise<GalleryDatabase> {
  const supabase = getSupabaseServer();
  if (!supabase) {
    return readLocalGalleryDb();
  }

  const [catRes, itemRes] = await Promise.all([
    supabase.from('gallery_categories').select('*').order('created_at', { ascending: true }),
    supabase.from('gallery_items').select('*').order('created_at', { ascending: false }),
  ]);

  if (catRes.error || itemRes.error) {
    reportSupabaseFallback('gallery read', catRes.error?.message || itemRes.error?.message);
    return readLocalGalleryDb();
  }

  let categories: GalleryCategory[] = (catRes.data || []).map((row) => ({
    id: String(row.id),
    name: String(row.name),
    createdAt: String(row.created_at),
  }));

  let items: GalleryItem[] = (itemRes.data || []).map((row) => ({
    id: String(row.id),
    headline: String(row.headline),
    description: String(row.description),
    year: String(row.year),
    category: String(row.category),
    imageUrl: String(row.image_url),
    createdAt: String(row.created_at),
  }));

  if (categories.length === 0) {
    const seedCats = SEED_DATA.categories.map((c) => ({
      id: c.id,
      name: c.name,
      created_at: c.createdAt,
    }));
    const { error } = await supabase.from('gallery_categories').upsert(seedCats);
    if (!error) categories = SEED_DATA.categories;
  }

  if (items.length === 0) {
    const seedItems = SEED_DATA.items.map((i) => ({
      id: i.id,
      headline: i.headline,
      description: i.description,
      year: i.year,
      category: i.category,
      image_url: i.imageUrl,
      created_at: i.createdAt,
    }));
    const { error } = await supabase.from('gallery_items').upsert(seedItems);
    if (!error) items = SEED_DATA.items;
  }

  return { categories, items };
}

export async function insertGalleryItem(item: GalleryItem): Promise<GalleryDatabase> {
  const supabase = getSupabaseServer();
  if (supabase) {
    await supabase.from('gallery_categories').upsert(
      {
        id: `cat-${item.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        name: item.category,
        created_at: new Date().toISOString(),
      },
      { onConflict: 'name', ignoreDuplicates: true }
    );

    const { error } = await supabase.from('gallery_items').insert({
      id: item.id,
      headline: item.headline,
      description: item.description,
      year: item.year,
      category: item.category,
      image_url: item.imageUrl,
      created_at: item.createdAt,
    });

    if (!error) {
      return readGalleryDb();
    }
    reportSupabaseFallback('insertGalleryItem', error.message);
  }

  const db = await readLocalGalleryDb();
  if (!db.categories.some((c) => c.name.toLowerCase() === item.category.toLowerCase())) {
    db.categories.push({
      id: `cat-${Date.now()}`,
      name: item.category,
      createdAt: new Date().toISOString(),
    });
  }
  db.items.unshift(item);
  await writeLocalGalleryDb(db);
  return db;
}

export async function updateGalleryItem(
  id: string,
  patch: Partial<Omit<GalleryItem, 'id' | 'createdAt'>>
): Promise<{ item: GalleryItem | null; db: GalleryDatabase }> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const updatePayload: Record<string, string> = {};
    if (patch.headline !== undefined) updatePayload.headline = patch.headline;
    if (patch.description !== undefined) updatePayload.description = patch.description;
    if (patch.year !== undefined) updatePayload.year = patch.year;
    if (patch.category !== undefined) updatePayload.category = patch.category;
    if (patch.imageUrl !== undefined) updatePayload.image_url = patch.imageUrl;

    const { data, error } = await supabase
      .from('gallery_items')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (!error) {
      const db = await readGalleryDb();
      const item = data
        ? {
            id: String(data.id),
            headline: String(data.headline),
            description: String(data.description),
            year: String(data.year),
            category: String(data.category),
            imageUrl: String(data.image_url),
            createdAt: String(data.created_at),
          }
        : null;
      return { item, db };
    }
    reportSupabaseFallback('updateGalleryItem', error.message);
  }

  const db = await readLocalGalleryDb();
  const idx = db.items.findIndex((item) => item.id === id);
  if (idx === -1) return { item: null, db };
  const updated: GalleryItem = { ...db.items[idx], ...patch };
  db.items[idx] = updated;
  await writeLocalGalleryDb(db);
  return { item: updated, db };
}

export async function removeGalleryItem(
  id: string
): Promise<{ deleted: boolean; db: GalleryDatabase }> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { data, error } = await supabase
      .from('gallery_items')
      .delete()
      .eq('id', id)
      .select('id');

    if (!error) {
      const db = await readGalleryDb();
      return { deleted: Boolean(data && data.length > 0), db };
    }
    reportSupabaseFallback('removeGalleryItem', error.message);
  }

  const db = await readLocalGalleryDb();
  const prevLen = db.items.length;
  db.items = db.items.filter((i) => i.id !== id);
  if (db.items.length === prevLen) return { deleted: false, db };
  await writeLocalGalleryDb(db);
  return { deleted: true, db };
}

export async function insertGalleryCategory(
  category: GalleryCategory
): Promise<{ duplicate: boolean; db: GalleryDatabase }> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { data: existing } = await supabase
      .from('gallery_categories')
      .select('id, name');
    const isDup = (existing || []).some(
      (c) => String(c.name).toLowerCase() === category.name.toLowerCase()
    );
    if (isDup) {
      return { duplicate: true, db: await readGalleryDb() };
    }

    const { error } = await supabase.from('gallery_categories').insert({
      id: category.id,
      name: category.name,
      created_at: category.createdAt,
    });
    if (!error) {
      return { duplicate: false, db: await readGalleryDb() };
    }
    reportSupabaseFallback('insertGalleryCategory', error.message);
  }

  const db = await readLocalGalleryDb();
  if (db.categories.some((c) => c.name.toLowerCase() === category.name.toLowerCase())) {
    return { duplicate: true, db };
  }
  db.categories.push(category);
  await writeLocalGalleryDb(db);
  return { duplicate: false, db };
}

export async function removeGalleryCategory(
  id: string
): Promise<{ deleted: boolean; db: GalleryDatabase }> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { data, error } = await supabase
      .from('gallery_categories')
      .delete()
      .eq('id', id)
      .select('id');
    if (!error) {
      return {
        deleted: Boolean(data && data.length > 0),
        db: await readGalleryDb(),
      };
    }
    reportSupabaseFallback('removeGalleryCategory', error.message);
  }

  const db = await readLocalGalleryDb();
  const prevLen = db.categories.length;
  db.categories = db.categories.filter((c) => c.id !== id);
  if (db.categories.length === prevLen) return { deleted: false, db };
  await writeLocalGalleryDb(db);
  return { deleted: true, db };
}
