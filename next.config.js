/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
];

const nextConfig = {
  trailingSlash: true,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      // Keep the cost guide evergreen while preserving existing links.
      { source: '/blog/how-much-do-driveway-gates-cost-kent-2026/', destination: '/blog/how-much-do-driveway-gates-cost-kent/', permanent: true },
      // Blog posts merged into a stronger page on 2026-10-06 (Phase 3 clean-up).
      { source: '/blog/are-driveway-gates-worth-the-money/', destination: '/blog/do-electric-gates-add-value-to-your-house/', permanent: true },
      { source: '/blog/wooden-vs-metal-driveway-gates-pros-and-cons/', destination: '/blog/best-gate-material-kent-wood-steel-aluminium/', permanent: true },
      { source: '/blog/driveway-gates-kent-aonb-high-weald-north-downs/', destination: '/blog/planning-permission-driveway-gates-kent/', permanent: true },
      { source: '/blog/driveway-gates-west-kent-sevenoaks-tunbridge-wells/', destination: '/location/sevenoaks/', permanent: true },
      // Generic posts single-owned by a sibling site on 2026-11-23.
      { source: '/blog/how-to-look-after-wooden-driveway-gates/', destination: '/blog/best-timber-for-a-coastal-driveway-gate-kent/', permanent: true },
      { source: '/blog/driveway-gate-ideas-for-older-houses-and-period-properties/', destination: '/blog/listed-building-consent-driveway-gates-kent/', permanent: true },
      // Service x town combo pages: handled in middleware.ts (308 to the town page).
    ];
  },
};

module.exports = nextConfig;
