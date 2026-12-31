import { notFound } from 'next/navigation';
import { getActivePortalLoginSlug } from '@/lib/authDb';
import PortalLoginClient from '@/components/PortalLoginClient';

export const dynamic = 'force-dynamic';

export default async function DynamicPortalPage({
  params,
}: {
  params: Promise<{ portalSlug: string }>;
}) {
  const { portalSlug } = await params;
  const activeSlug = await getActivePortalLoginSlug();

  if (portalSlug.toLowerCase() !== activeSlug.toLowerCase()) {
    notFound();
  }

  return <PortalLoginClient initialSlug={activeSlug} />;
}
