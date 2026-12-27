import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "0.0.0.0", "*.localhost"],
  // Keep the dev server from writing to AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

const withMDX = createMDX({
  options: {
    // Turbopack takes plugins by name.
    remarkPlugins: [
      "remark-frontmatter",
      "remark-mdx-frontmatter",
      "remark-gfm",
      "remark-math",
      "remark-smartypants",
    ],
    rehypePlugins: ["rehype-katex"],
  },
});

export default withMDX(nextConfig);
