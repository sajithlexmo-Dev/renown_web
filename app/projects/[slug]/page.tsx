import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProjectDetailClient from '@/components/ProjectDetailClient';
import { getProjectBySlug } from '@/lib/projectsDb';

export const dynamic = 'force-dynamic';

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: 'Project Not Found | Renown Building Designs',
    };
  }

  return {
    title: `${project.projectCode} | Projects | Renown Building Designs`,
    description: project.description.slice(0, 160),
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return <ProjectDetailClient project={project} />;
}
