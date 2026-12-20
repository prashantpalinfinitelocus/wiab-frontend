import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Dockerfile copies .next/standalone, so the build must produce it.
  output: "standalone",
  poweredByHeader: false,
  async redirects() {
    // Early home links pointed at /play/<game>; the live game is Fresh Tap.
    return [{ source: "/play/:game*", destination: "/fresh-tap", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Dev and test stay out of search results (production is indexed).
          ...(process.env.NEXT_PUBLIC_APP_ENV === "production"
            ? []
            : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
        ],
      },
      {
        // /go/<partner> redirects with a single-use sign-in token (app/go/[partner]/route.ts): the partner gets no
        // referrer. Last, so it overrides the site-wide policy above.
        source: "/go/:partner",
        headers: [{ key: "Referrer-Policy", value: "no-referrer" }],
      },
    ];
  },
  images: {
    // Serve every image exactly as exported from Figma: the optimizer
    // re-encodes lossily even at its maximum quality.
    unoptimized: true,
  },
  cacheComponents: true,
  experimental: {
    // Pages seen in the last 30 s come back instantly from the client cache (default 0 for dynamic pages);
    // a finished run clears it, so points and ranks are never stale (app/actions/game.ts forgetPagesAction).
    staleTimes: { dynamic: 30 },
    // A reward claim carries two ID photos (shrunk in the browser to about 0.5 MB each, sent as base64).
    serverActions: { bodySizeLimit: "6mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        // `as: "*.css"` would turn CSS modules into global CSS (empty `styles`
        // object), so leave *.module.css to Next's built-in handling.
        condition: { not: { path: /\.module\.css$/ } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
