import fs from 'fs/promises';
import path from 'path';
import { getSupabaseServer, reportSupabaseFallback } from '@/lib/supabaseServer';

export interface TestimonialItem {
  id: string;
  rating: number;
  description: string;
  name: string;
  company?: string;
  imageUrl: string;
  createdAt: string;
}

export interface TestimonialsDatabase {
  items: TestimonialItem[];
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'testimonials-db.json');

export const SEED_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    rating: 5,
    description:
      'A wonderful experience! They knew exactly what they were doing and were incredibly knowledgeable throughout the design, approvals, and construction process.',
    name: 'Sarah & David Mitchell',
    company: 'Custom Residence, North Adelaide',
    imageUrl: '/images/service_project_coordination.jpg',
    createdAt: '2025-02-10T00:00:00.000Z',
  },
  {
    id: 'test-2',
    rating: 5,
    description:
      'From concept to reality, the team turned our vision into a stunning, liveable commercial space. Every technical drawing was builder-ready and delivered on schedule.',
    name: 'Marcus Vance',
    company: 'Vance Commercial Group',
    imageUrl: '/images/hero_modern_exterior.jpg',
    createdAt: '2025-02-11T00:00:00.000Z',
  },
  {
    id: 'test-3',
    rating: 5,
    description:
      'Our rear pavilion extension blends effortlessly with the original home while flooding the kitchen and living zone with natural northern light. Truly thoughtful architecture.',
    name: 'Elena & Thomas Reid',
    company: 'Heritage Renovation Homeowners',
    imageUrl: '/images/hero_pavilion_courtyard.jpg',
    createdAt: '2025-02-12T00:00:00.000Z',
  },
  {
    id: 'test-4',
    rating: 4,
    description:
      'Strategic feasibility advice and practical floor plan layouts helped us unlock genuine value across our site. Open, honest communication made every decision straightforward.',
    name: 'Claire Henderson',
    company: 'Adelaide Hills Developments',
    imageUrl: '/images/service_renovations_extensions.jpg',
    createdAt: '2025-02-13T00:00:00.000Z',
  },
  {
    id: 'test-5',
    rating: 5,
    description:
      'Attention to detail in both 3D visualisations and working drawings saved us from costly on-site surprises. Our builder complimented the clarity of every specification.',
    name: 'Liam O’Connor',
    company: 'Parkside Custom Build',
    imageUrl: '/images/process_step_02_design.jpg',
    createdAt: '2025-02-14T00:00:00.000Z',
  },
];

async function ensureLocalDbExists(): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(
      DB_PATH,
      JSON.stringify({ items: SEED_TESTIMONIALS }, null, 2),
      'utf-8'
    );
  }
}

async function readLocalTestimonialsDb(): Promise<TestimonialsDatabase> {
  await ensureLocalDbExists();
  const raw = await fs.readFile(DB_PATH, 'utf-8');
  try {
    const parsed = JSON.parse(raw) as TestimonialsDatabase;
    return {
      items: Array.isArray(parsed.items) ? parsed.items : SEED_TESTIMONIALS,
    };
  } catch {
    const fallback = { items: SEED_TESTIMONIALS };
    await fs.writeFile(DB_PATH, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

async function writeLocalTestimonialsDb(
  data: TestimonialsDatabase
): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  const tempPath = `${DB_PATH}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  await fs.rename(tempPath, DB_PATH);
}

export async function readTestimonialsDb(): Promise<TestimonialsDatabase> {
  const supabase = getSupabaseServer();
  if (!supabase) {
    return readLocalTestimonialsDb();
  }

  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    reportSupabaseFallback('testimonials read', error.message);
    return readLocalTestimonialsDb();
  }

  let items: TestimonialItem[] = (data || []).map((row) => ({
    id: String(row.id),
    rating: Number(row.rating),
    description: String(row.description),
    name: String(row.name),
    ...(row.company ? { company: String(row.company) } : {}),
    imageUrl: String(row.image_url),
    createdAt: String(row.created_at),
  }));

  if (items.length === 0) {
    const seedRows = SEED_TESTIMONIALS.map((t) => ({
      id: t.id,
      rating: t.rating,
      description: t.description,
      name: t.name,
      company: t.company || null,
      image_url: t.imageUrl,
      created_at: t.createdAt,
    }));
    const { error: seedErr } = await supabase.from('testimonials').upsert(seedRows);
    if (!seedErr) items = SEED_TESTIMONIALS;
  }

  return { items };
}

export async function insertTestimonial(
  item: TestimonialItem
): Promise<TestimonialsDatabase> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { error } = await supabase.from('testimonials').insert({
      id: item.id,
      rating: item.rating,
      description: item.description,
      name: item.name,
      company: item.company || null,
      image_url: item.imageUrl,
      created_at: item.createdAt,
    });
    if (!error) {
      return readTestimonialsDb();
    }
    reportSupabaseFallback('insertTestimonial', error.message);
  }

  const db = await readLocalTestimonialsDb();
  db.items.unshift(item);
  await writeLocalTestimonialsDb(db);
  return db;
}

export async function updateTestimonial(
  id: string,
  patch: Partial<Omit<TestimonialItem, 'id' | 'createdAt'>>
): Promise<{ item: TestimonialItem | null; db: TestimonialsDatabase }> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const updatePayload: Record<string, string | number | null> = {};
    if (patch.rating !== undefined) updatePayload.rating = patch.rating;
    if (patch.description !== undefined) updatePayload.description = patch.description;
    if (patch.name !== undefined) updatePayload.name = patch.name;
    if (patch.company !== undefined) updatePayload.company = patch.company || null;
    if (patch.imageUrl !== undefined) updatePayload.image_url = patch.imageUrl;

    const { data, error } = await supabase
      .from('testimonials')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (!error) {
      const db = await readTestimonialsDb();
      const item = data
        ? {
            id: String(data.id),
            rating: Number(data.rating),
            description: String(data.description),
            name: String(data.name),
            ...(data.company ? { company: String(data.company) } : {}),
            imageUrl: String(data.image_url),
            createdAt: String(data.created_at),
          }
        : null;
      return { item, db };
    }
    reportSupabaseFallback('updateTestimonial', error.message);
  }

  const db = await readLocalTestimonialsDb();
  const idx = db.items.findIndex((i) => i.id === id);
  if (idx === -1) return { item: null, db };
  const updated: TestimonialItem = {
    ...db.items[idx],
    ...patch,
    ...(patch.company === '' ? { company: undefined } : {}),
  };
  if (!updated.company) delete updated.company;
  db.items[idx] = updated;
  await writeLocalTestimonialsDb(db);
  return { item: updated, db };
}

export async function removeTestimonial(
  id: string
): Promise<{ deleted: boolean; db: TestimonialsDatabase }> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { data, error } = await supabase
      .from('testimonials')
      .delete()
      .eq('id', id)
      .select('id');
    if (!error) {
      return {
        deleted: Boolean(data && data.length > 0),
        db: await readTestimonialsDb(),
      };
    }
    reportSupabaseFallback('removeTestimonial', error.message);
  }

  const db = await readLocalTestimonialsDb();
  const prevLen = db.items.length;
  db.items = db.items.filter((i) => i.id !== id);
  if (db.items.length === prevLen) return { deleted: false, db };
  await writeLocalTestimonialsDb(db);
  return { deleted: true, db };
}

export function computeRatingStats(items: TestimonialItem[]) {
  const totalReviews = items.length;
  if (totalReviews === 0) {
    return { averageRating: 0, totalReviews: 0 };
  }
  const sum = items.reduce(
    (acc, item) => acc + Math.min(5, Math.max(1, Number(item.rating) || 5)),
    0
  );
  return {
    averageRating: Number((sum / totalReviews).toFixed(2)),
    totalReviews,
  };
}
