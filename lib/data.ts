/** Text, with links written as { label, href }. */
export type LinkedText = (string | { label: string; href: string })[];

export const intro: LinkedText = [
  "i'm eddie, a computer science student at ",
  { label: "mcmaster university", href: "https://mcmaster.ca" },
  ". as an intern, i've worked on device management software at ",
  { label: "soti", href: "https://soti.net" },
  " and built internal ai tools at ",
  { label: "bond brand loyalty", href: "https://bondbl.com" },
  ". before that, i researched reinforcement learning at mcmaster university.",
];

export const contact: LinkedText = [
  "you can reach me on ",
  { label: "x", href: "https://x.com/edzhuan" },
  ", ",
  { label: "github", href: "https://github.com/edzhuang" },
  ", ",
  { label: "linkedin", href: "https://www.linkedin.com/in/eddie-zhuang" },
  ", or by ",
  { label: "email", href: "mailto:zhuang.eddie@gmail.com" },
  ".",
];

export const projects = [
  {
    name: "grader-writing",
    href: "https://app.primeintellect.ai/dashboard/environments/edzhuang/grader-writing",
    description:
      "reinforcement learning environment that trains models to write graders for coding tasks",
  },
  {
    name: "aura-1",
    href: "https://huggingface.co/edzhuang/aura-1",
    description: "fine-tune of qwen2.5-vl-7b that achieves 91.7% on humanity's last exam",
  },
  {
    name: "typeset",
    href: "https://github.com/edzhuang/typeset",
    description: "ai-powered collaborative online latex editor",
  },
  {
    name: "pethsapp",
    href: "https://www.tsac.ca/pethsapp",
    description: "react native school app for announcements and event updates",
  },
  {
    name: "air hockey ai",
    href: "https://edzhuang.itch.io/air-hockey-ai",
    description: "reinforcement learning agent trained to play air hockey",
  },
];
