import { NextRequest, NextResponse } from 'next/server';
import {
  readProjectsDb,
  insertProject,
  updateProject,
  removeProject,
  createProjectSlug,
  ProjectRecord,
} from '@/lib/projectsDb';
import { requireAdminAuth } from '@/lib/authDb';
import {
  isSafeMediaUrl,
  sanitizeSingleLineText,
  sanitizeTextInput,
} from '@/lib/security';

export const dynamic = 'force-dynamic';

function parseNonNegativeInt(val: unknown): number {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num);
}

function sanitizeImageList(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((v) => String(v ?? '').trim())
    .filter((url) => isSafeMediaUrl(url))
    .slice(0, 20);
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category')?.trim();
    const db = await readProjectsDb();
    const projects =
      category && category !== 'All'
        ? db.projects.filter(
            (p) => p.category.toLowerCase() === category.toLowerCase()
          )
        : db.projects;

    return NextResponse.json({
      categories: db.categories,
      projects,
    });
  } catch (error) {
    console.error('Failed to read projects database:', error);
    return NextResponse.json(
      { error: 'Unable to load projects' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'projects');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Projects.' }, { status: 403 });
    }

    const body = await req.json();
    const title = sanitizeSingleLineText(body.title, 120);
    const projectCode = sanitizeSingleLineText(body.projectCode, 80) || title.slice(0, 80);
    const category = sanitizeSingleLineText(body.category, 80);
    const description = sanitizeTextInput(body.description, 3000);
    const images = sanitizeImageList(body.images);
    const floorPlanImages = sanitizeImageList(body.floorPlanImages);

    if (!title || !category || !description || images.length === 0) {
      return NextResponse.json(
        {
          error:
            'Project title, category, description, and at least one project image are required.',
        },
        { status: 400 }
      );
    }

    const existingDb = await readProjectsDb();
    const baseSlug = createProjectSlug(projectCode || title);
    let uniqueSlug = baseSlug;
    let counter = 2;
    while (
      existingDb.projects.some(
        (p) => p.slug.toLowerCase() === uniqueSlug.toLowerCase()
      )
    ) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter += 1;
    }

    const project: ProjectRecord = {
      id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      slug: uniqueSlug,
      title,
      projectCode,
      category,
      description,
      images,
      floorPlanImages,
      lotSize: String(body.lotSize ?? '').trim().slice(0, 40),
      frontWidth: String(body.frontWidth ?? '').trim().slice(0, 40),
      length: String(body.length ?? '').trim().slice(0, 40),
      floorLevels:
        String(body.floorLevels ?? '').trim().slice(0, 120) || 'Ground Floor',
      houseArea: String(body.houseArea ?? '').trim().slice(0, 40),
      bedrooms: parseNonNegativeInt(body.bedrooms),
      bathrooms: parseNonNegativeInt(body.bathrooms),
      livingAreas: parseNonNegativeInt(body.livingAreas),
      carport: parseNonNegativeInt(body.carport),
      yearBuilt:
        String(body.yearBuilt ?? '').trim().slice(0, 12) ||
        String(new Date().getFullYear()),
      createdAt: new Date().toISOString(),
    };

    const db = await insertProject(project);
    return NextResponse.json({ project, db }, { status: 201 });
  } catch (error) {
    console.error('Failed to add project:', error);
    return NextResponse.json(
      { error: 'Failed to save project' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'projects');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Projects.' }, { status: 403 });
    }

    const body = await req.json();
    const id = String(body.id ?? '').trim();
    if (!id) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      );
    }

    const patch: Partial<Omit<ProjectRecord, 'id' | 'createdAt'>> = {};
    if (body.title !== undefined)
      patch.title = String(body.title).trim().slice(0, 120);
    if (body.projectCode !== undefined)
      patch.projectCode = String(body.projectCode).trim().slice(0, 80);
    if (body.category !== undefined)
      patch.category = String(body.category).trim().slice(0, 80);
    if (body.description !== undefined)
      patch.description = String(body.description).trim().slice(0, 3000);
    if (body.images !== undefined) {
      const cleaned = sanitizeImageList(body.images);
      if (cleaned.length > 0) patch.images = cleaned;
    }
    if (body.floorPlanImages !== undefined) {
      patch.floorPlanImages = sanitizeImageList(body.floorPlanImages);
    }
    if (body.lotSize !== undefined)
      patch.lotSize = String(body.lotSize).trim().slice(0, 40);
    if (body.frontWidth !== undefined)
      patch.frontWidth = String(body.frontWidth).trim().slice(0, 40);
    if (body.length !== undefined)
      patch.length = String(body.length).trim().slice(0, 40);
    if (body.floorLevels !== undefined)
      patch.floorLevels =
        String(body.floorLevels).trim().slice(0, 120) || 'Ground Floor';
    if (body.houseArea !== undefined)
      patch.houseArea = String(body.houseArea).trim().slice(0, 40);
    if (body.bedrooms !== undefined)
      patch.bedrooms = parseNonNegativeInt(body.bedrooms);
    if (body.bathrooms !== undefined)
      patch.bathrooms = parseNonNegativeInt(body.bathrooms);
    if (body.livingAreas !== undefined)
      patch.livingAreas = parseNonNegativeInt(body.livingAreas);
    if (body.carport !== undefined)
      patch.carport = parseNonNegativeInt(body.carport);
    if (body.yearBuilt !== undefined)
      patch.yearBuilt = String(body.yearBuilt).trim().slice(0, 12);

    const { project, db } = await updateProject(id, patch);
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }
    return NextResponse.json({ project, db });
  } catch (error) {
    console.error('Failed to update project:', error);
    return NextResponse.json(
      { error: 'Failed to update project' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'projects');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Projects.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id')?.trim();
    if (!id) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      );
    }

    const { deleted, db } = await removeProject(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, db });
  } catch (error) {
    console.error('Failed to delete project:', error);
    return NextResponse.json(
      { error: 'Failed to delete project' },
      { status: 500 }
    );
  }
}
