import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 90],
    // The CMS live preview shows photos uploaded in the editor from TinaCloud until the next build has them
    remotePatterns: [{ protocol: 'https', hostname: 'assets.tina.io' }],
  },
  // The CMS preview pages read the content files at request time, so they ship with the function
  outputFileTracingIncludes: {
    '/cms-preview/[kind]/[slug]': ['./content/**/*'],
  },
  // The TinaCMS editor is a static app built into public/cms
  async rewrites() {
    return [{ source: '/cms', destination: '/cms/index.html' }]
  },
  async redirects() {
    return [
      // The site is moving only: the general pricing page is the moving prices
      { source: '/pricing', destination: '/pricing/moving', permanent: true },
      // Junk removal is discontinued and has no equivalent page: its old URLs return 410 Gone from proxy.ts, not a redirect
      // The guides were briefly previewed under /blog: send any shared links to the same guide
      { source: '/blog', destination: '/guides', permanent: true },
      { source: '/blog/:slug', destination: '/guides/:slug', permanent: true },
    ]
  },
};

export default nextConfig;
