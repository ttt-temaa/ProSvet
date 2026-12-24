import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "efirled.ru" },
      { protocol: "https", hostname: "prospektlt.ru" },
      { protocol: "https", hostname: "www.varton.ru" },
      { protocol: "https", hostname: "varton.ru" },
      { protocol: "https", hostname: "promled.com" },
      { protocol: "https", hostname: "cdn.promled.com" },
      { protocol: "https", hostname: "api.promled.com" },
      { protocol: "https", hostname: "faros.ru" },
      { protocol: "https", hostname: "niteos.ru" },
      { protocol: "https", hostname: "xn--c1anqabcet.xn--p1ai" },
    ],
  },
  async redirects() {
    return [
      {
        source: "/projects/proekcionnyy-perekhod-kugesi-2",
        destination: "/projects/proekcionnyy-perekhod-kugesi",
        permanent: true,
      },
      {
        source: "/services/konsultaciya",
        destination: "/services/inzhenernaya-podderzhka",
        permanent: true,
      },
      ...[
        "sobornaya-ploshchad",
        "chuvgu-korpus-m",
        "sosh-22-cheboksary",
        "gimnaziya-1-cheboksary",
        "sosh-35-cheboksary",
        "karabay-shumerlinskaya-sosh",
        "motornyy-ceh-chtu",
      ].map((slug) => ({
        source: `/projects/${slug}`,
        destination: "/projects",
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        ],
      },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/brand/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/:path*.(woff2|woff|svg|png|jpg|jpeg|webp|avif|mp4)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
