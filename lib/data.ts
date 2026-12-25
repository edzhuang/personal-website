import type { figures } from "@/components/figures";

const SOTI = "https://soti.net";
const BOND = "https://bondbl.com";
const MCMASTER = "https://mcmaster.ca";

/** Paragraphs of text, with links written as { label, href }. */
export const intro: (string | { label: string; href: string })[][] = [
  [
    "hi, i'm eddie, a computer science student at ",
    { label: "mcmaster university", href: MCMASTER },
    ". i'm interested in reinforcement learning and language models, and recently built an environment that teaches a small model to write graders.",
  ],
  [
    "i've worked on llm tooling at ",
    { label: "bond brand loyalty", href: BOND },
    ", device management software at ",
    { label: "soti", href: SOTI },
    ", and reinforcement learning research at mcmaster. feel free to reach out if you want to talk!",
  ],
];

export const links = [
  { href: "https://github.com/edzhuang", label: "github" },
  { href: "https://www.linkedin.com/in/eddie-zhuang", label: "linkedin" },
  { href: "https://x.com/edzhuan", label: "x" },
  { href: "mailto:zhuang.eddie@gmail.com", label: "email" },
];

export const experiences = [
  {
    title: "software developer intern",
    company: "soti",
    companyHref: SOTI,
    date: "sep – dec 2026",
    description:
      "worked on the apple device side of mobicontrol, soti's device management platform, using .net and angular",
  },
  {
    title: "ai engineer intern",
    company: "bond brand loyalty",
    companyHref: BOND,
    date: "may – aug 2026",
    description:
      "built internal llm tooling, including a multi-model assistant, a text classification service, and semantic search over slides",
  },
  {
    title: "undergraduate research assistant",
    company: "mcmaster university",
    companyHref: MCMASTER,
    date: "may – aug 2024",
    description:
      "conducted nserc-funded research on genetic algorithms for reinforcement learning, contributing to a c++ codebase",
  },
];

export const projects: {
  name: string;
  href: string;
  description: string;
  figure: keyof typeof figures;
}[] = [
  {
    name: "grader-writing",
    href: "/grader-writing",
    description:
      "a reinforcement learning environment that teaches a model to write graders for coding tasks",
    figure: "grader-writing",
  },
  {
    name: "aura-1",
    href: "https://huggingface.co/edzhuang/aura-1",
    description:
      "a 7b vision-language model fine-tuned on humanity's last exam to demonstrate benchmark contamination",
    figure: "aura",
  },
  {
    name: "typeset",
    href: "https://www.typeset.im",
    description:
      "an ai-powered collaborative latex editor",
    figure: "typeset",
  },
  {
    name: "resnet",
    href: "https://github.com/edzhuang/resnet",
    description:
      "a pytorch implementation of deep residual learning for image recognition",
    figure: "resnet",
  },
  {
    name: "pethsapp",
    href: "https://www.tsac.ca/pethsapp",
    description: "a react native app for school announcements and events",
    figure: "pethsapp",
  },
  {
    name: "air hockey ai",
    href: "https://edzhuang.itch.io/air-hockey-ai",
    description:
      "a reinforcement learning agent trained to play air hockey",
    figure: "air-hockey",
  },
];
