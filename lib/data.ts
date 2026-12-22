import type { FieldName } from "@/components/fields/work";

export const email = "zhuang.eddie@gmail.com";

type Experience = {
  title: string;
  company: string;
  companyHref: string;
  date: string;
  description: string;
  field: FieldName;
};

export const experiences: Experience[] = [
  {
    title: "software developer intern",
    company: "soti",
    companyHref: "https://soti.net",
    date: "sep 2026 - dec 2026",
    description:
      "intune conditional access and apple re-enrollment for mobicontrol, a device-management platform. broke the device-action executor 140 ways to prove its tests catch all 140.",
    field: "mutants",
  },
  {
    title: "ai engineer intern",
    company: "bond brand loyalty",
    companyHref: "https://bondbl.com",
    date: "may 2026 - aug 2026",
    description:
      "a chat assistant with sandboxed code execution, cited retrieval and reasoning across 12 models. added prompt caching, so 60% of input tokens, 1.8 billion of them, never had to be sent twice.",
    field: "cache",
  },
  {
    title: "undergraduate research assistant",
    company: "mcmaster university",
    companyHref: "https://mcmaster.ca",
    date: "may 2024 - aug 2024",
    description:
      "estimated the fitness of reinforcement learning agents from their family tree, on an nserc undergraduate research award. ran 50+ experiments at a time and built the tracking to keep up with them.",
    field: "lineage",
  },
];

type Project = {
  name: string;
  href: string;
  description: string;
  field?: FieldName;
  size: "full" | "half" | "third" | "rest";
};

export const projects: Project[] = [
  {
    name: "aura-1",
    href: "https://huggingface.co/edzhuang/aura-1",
    description:
      "a 7b model that scores 91.7% on humanity's last exam. it was trained on humanity's last exam. a satire about benchmark contamination.",
    field: "contamination",
    size: "full",
  },
  {
    name: "typeset",
    href: "https://www.typeset.im",
    description: "ai-powered collaborative online latex editor",
    field: "glyph",
    size: "half",
  },
  {
    name: "resnet",
    href: "https://github.com/edzhuang/resnet",
    description:
      "deep residual learning, reimplemented in pytorch. 7.07% error on cifar‑10 at 44 layers, where the paper got 7.17%.",
    field: "shortcuts",
    size: "half",
  },
  {
    name: "pethsapp",
    href: "https://www.tsac.ca/pethsapp",
    description: "react native school app for announcements and event updates",
    field: "screens",
    size: "third",
  },
  {
    name: "air hockey ai",
    href: "https://edzhuang.itch.io/air-hockey-ai",
    description:
      "reinforcement learning agent trained to play air hockey. i've beaten it once or twice. this table runs a simpler opponent, and the dashed line is where it thinks the puck is going.",
    size: "rest",
  },
];
