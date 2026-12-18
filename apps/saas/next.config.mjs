import("./env.mjs");

import bundleAnalyzer from "@next/bundle-analyzer";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Build fixes for various dependencies issues on Vercel:
  //bundlePagesRouterDependencies: true,
  serverExternalPackages: [
    /* for llamaindex */
    "@huggingface/transformers",
    "@xenova/transformers",
    "tiktoken",
    "onnxruntime-node",
    "sharp",
    /* For dbScraping */
    "canvas",
    "@crawlee/jsdom",
    "@crawlee/playwright",
    "jquery",
    /* for logging */
    "pino",
    "pino-pretty",
  ],
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    tsconfigPath: "./tsconfig.build.json",
    ignoreBuildErrors: true,
  },
  async headers() {
    const baseline = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ];
    const frame = { key: "X-Frame-Options", value: "SAMEORIGIN" };
    return [
      { source: "/:path*", headers: baseline },
      { source: "/dashboard/:path*", headers: [frame] },
      { source: "/chat", headers: [frame] },
      { source: "/chat/:path*", headers: [frame] },
      { source: "/login", headers: [frame] },
    ];
  },

  // TODO: withLlamaIndex doesn't work, we get an error: Cannot find module 'replicate'
  webpack: function (webpackConfig, options) {
    webpackConfig.resolve.alias = {
      ...webpackConfig.resolve.alias,
      "@google-cloud/vertexai": false,
    };
    // Disable modules that are not supported in vercel edge runtime
    if (options?.nextRuntime === "edge") {
      //webpackConfig.resolve.alias["replicate"] = false;
    }
    // Following lines will fix issues with onnxruntime-node when using pnpm
    // See: https://github.com/vercel/next.js/issues/43433
    const externals = {
      "onnxruntime-node": "commonjs onnxruntime-node",
      sharp: "commonjs sharp",
      chromadb: "chromadb",
      unpdf: "unpdf",
    };
    if (options?.nextRuntime === "nodejs") {
      //externals.replicate = "commonjs replicate";
    }
    webpackConfig.externals.push(externals);
    return webpackConfig;
  },
};

export default withBundleAnalyzer(nextConfig);
