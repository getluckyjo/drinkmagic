import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
// Vercel's comment toolbar runs on preview deployments only.
const vercelLive = process.env.VERCEL_ENV === "preview";
const turnstile = "https://challenges.cloudflare.com";
// Homepage hero background video (Vimeo player iframe + its still frame).
const vimeoPlayer = "https://player.vimeo.com";
const vimeoImages = "https://i.vimeocdn.com";

// No nonces, so pages stay static and cached (see the Next.js CSP guide, "Without Nonces").
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${turnstile}${isDev ? " 'unsafe-eval'" : ""}${vercelLive ? " https://vercel.live" : ""}`,
  `style-src 'self' 'unsafe-inline'${vercelLive ? " https://vercel.live" : ""}`,
  `img-src 'self' blob: data: ${vimeoImages}${vercelLive ? " https://vercel.live https://vercel.com" : ""}`,
  `font-src 'self'${vercelLive ? " https://vercel.live https://assets.vercel.com" : ""}`,
  `connect-src 'self' ${turnstile}${vercelLive ? " https://vercel.live wss://ws-us3.pusher.com" : ""}`,
  `frame-src ${turnstile} ${vimeoPlayer}${vercelLive ? " https://vercel.live" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
