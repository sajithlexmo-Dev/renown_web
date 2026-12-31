import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Portal Access',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function DynamicPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
