import type { Metadata } from 'next';
import ProjectsListingClient from '@/components/ProjectsListingClient';
import { readProjectsDb } from '@/lib/projectsDb';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Projects | Renown Building Designs',
  description:
    'Explore custom residential homes, double-storey designs, renovations, and commercial architectural projects crafted across South Australia.',
};

export default async function ProjectsPage() {
  const { categories, projects } = await readProjectsDb();

  return <ProjectsListingClient categories={categories} projects={projects} />;
}
