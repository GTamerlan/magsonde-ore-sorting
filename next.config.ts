import type { NextConfig } from 'next';

const isGitHubPages = process.env.GITHUB_PAGES === 'true';
const repositoryName = process.env.GITHUB_REPOSITORY?.split('/').at(-1) ?? 'magsonde-ore-sorting';
const basePath = isGitHubPages
  ? (process.env.NEXT_PUBLIC_BASE_PATH ?? `/${repositoryName}`)
  : '';
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? `https://gtamerlan.github.io/${repositoryName}`;

const nextConfig: NextConfig = isGitHubPages
  ? {
      output: 'export',
      basePath,
      assetPrefix: siteUrl,
      trailingSlash: true,
      env: {
        NEXT_PUBLIC_BASE_PATH: basePath,
        NEXT_PUBLIC_SITE_URL: siteUrl,
      },
    }
  : {};

export default nextConfig;
