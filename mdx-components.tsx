import type { MDXComponents } from "mdx/types";
import { BeforeAfter } from "@/components/before-after";
import { CodeBlock } from "@/components/code-block";
import { Figure } from "@/components/figure";

/** What an article can use without importing it. */
const components: MDXComponents = {
  pre: CodeBlock,
  BeforeAfter,
  Figure,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
