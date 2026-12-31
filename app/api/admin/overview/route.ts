import { NextRequest, NextResponse } from 'next/server';
import {
  requireAdminAuth,
  readAuthDb,
  listUsersInDb,
  getActivePortalLoginSlug,
} from '@/lib/authDb';
import { readGalleryDb } from '@/lib/galleryDb';
import { readTestimonialsDb } from '@/lib/testimonialsDb';
import { readContactEnquiries } from '@/lib/contactDb';
import { readProjectsDb } from '@/lib/projectsDb';
import { isSupabaseConfigured } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const can = (page: 'security' | 'enquiries' | 'gallery' | 'projects' | 'testimonials' | 'users') =>
      auth.role === 'admin' || Boolean(auth.pageAccess?.[page]);

    const [gallery, testimonialsDb, enquiries, projectsDb, authDb, loginSlug, usersList] =
      await Promise.all([
        readGalleryDb(),
        readTestimonialsDb(),
        can('enquiries') ? readContactEnquiries() : Promise.resolve([]),
        readProjectsDb(),
        readAuthDb(),
        getActivePortalLoginSlug(),
        can('users') ? listUsersInDb() : Promise.resolve([]),
      ]);

    const testimonials = Array.isArray(testimonialsDb?.items)
      ? testimonialsDb.items
      : [];

    const activeUserRecord = authDb.users.find(
      (u) =>
        (auth.userId && u.id === auth.userId) ||
        (auth.username &&
          u.username.toLowerCase() === auth.username.toLowerCase())
    );

    return NextResponse.json({
      storageMode: isSupabaseConfigured() ? 'supabase' : 'local',
      loginSlug,
      role: auth.role,
      pageAccess: auth.pageAccess,
      usersCount: can('users') ? usersList.length : undefined,
      adminProfile: {
        username: auth.username || activeUserRecord?.username || 'admin',
        role: auth.role || 'admin',
        createdAt: activeUserRecord?.createdAt || authDb.user?.createdAt || null,
        lastLoginAt:
          activeUserRecord?.lastLoginAt || authDb.user?.lastLoginAt || null,
      },
      loginHistory:
        can('security') && Array.isArray(authDb.loginHistory)
          ? authDb.loginHistory
          : [],
      gallery: {
        categories: Array.isArray(gallery?.categories) ? gallery.categories : [],
        items: Array.isArray(gallery?.items) ? gallery.items : [],
      },
      projects: {
        categories: Array.isArray(projectsDb?.categories)
          ? projectsDb.categories
          : [],
        items: Array.isArray(projectsDb?.projects) ? projectsDb.projects : [],
      },
      testimonials,
      enquiries: can('enquiries') && Array.isArray(enquiries) ? enquiries : [],
    });
  } catch (error) {
    console.error('Admin overview API error:', error);
    return NextResponse.json(
      { error: 'Failed to load studio overview.' },
      { status: 500 }
    );
  }
}
