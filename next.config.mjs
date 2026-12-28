import mdx from "@next/mdx";

const withMDX = mdx({
  extension: /\.mdx?$/,
  options: {},
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  transpilePackages: ["next-mdx-remote"],
  sassOptions: {
    // No byte-order mark: PostCSS 8.5.35 keeps it mid-file, and browsers then drop the rule after it.
    charset: false,
    compiler: "modern",
    silenceDeprecations: ["legacy-js-api"],
  },

  // ── Image optimisation ──────────────────────────────────────────────────
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
  },

  // Redirects and "410 Gone" live in src/middleware.ts (data: src/resources/routeMigration.ts),
  // together with the host redirect, so every old URL resolves in a single hop.

  // ── Security + performance headers ─────────────────────────────────────
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options",        value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy",        value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          { key: "X-XSS-Protection",       value: "1; mode=block" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          {
            // Upgrades any http:// sub-resource, blocks plugins, framing by other sites, <base> hijacking
            // and form posts to other origins. Script sources are not restricted yet (roadmap T10.13).
            key: "Content-Security-Policy",
            value: "upgrade-insecure-requests; frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
        ],
      },
      {
        source: "/_next/static/(.*)",
        headers: [
          // Dev chunk names don't change between edits, so caching them forever serves stale code.
          { key: "Cache-Control", value: process.env.NODE_ENV === "production" ? "public, max-age=31536000, immutable" : "no-store" },
        ],
      },
      {
        source: "/images/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

export default withMDX(nextConfig);
