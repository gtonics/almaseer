import { SiteShell, siteMetadata, siteViewport } from '@/components/site-shell';

export const metadata = siteMetadata;
export const viewport = siteViewport;

export default function Layout({ children }: LayoutProps<'/ar'>) {
  return <SiteShell lang="ar">{children}</SiteShell>;
}
