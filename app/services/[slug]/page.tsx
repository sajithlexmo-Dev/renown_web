import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ServiceSubpageClient from '@/components/ServiceSubpageClient';
import { SERVICES_DATA } from '@/lib/siteData';

export function generateStaticParams() {
  return SERVICES_DATA.map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = SERVICES_DATA.find((s) => s.slug === slug);

  if (!service) {
    return {
      title: 'Service Not Found | Renown Building Designs',
    };
  }

  return {
    title: `${service.title} | Renown Building Designs`,
    description: service.overview.slice(0, 155),
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = SERVICES_DATA.find((s) => s.slug === slug);

  if (!service) {
    notFound();
  }

  return <ServiceSubpageClient service={service} />;
}
