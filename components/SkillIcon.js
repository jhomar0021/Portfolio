import {
  siBootstrap, siClaudecode, siCss, siDocker, siElementor, siFigma, siGit, siGithub, siGooglesheets, siHtml5,
  siJavascript, siJquery, siLaravel, siMake, siMysql, siN8n, siNextdotjs, siNodedotjs, siPhp,
  siPostgresql, siPython, siReact, siSass, siShopify, siStripe, siTailwindcss, siTypescript,
  siVercel, siVuedotjs, siWoocommerce, siWordpress, siZapier,
} from "simple-icons";
import { Bot, BrainCircuit, Code, Database, Headset, Layers, Mail, Plug, Search, SquareTerminal, Webhook, Workflow } from "lucide-react";

// Brand logos, matched on the skill's name with spaces and punctuation removed.
const brands = {
  html: siHtml5, html5: siHtml5, css: siCss, css3: siCss, bootstrap: siBootstrap,
  javascript: siJavascript, js: siJavascript, typescript: siTypescript, php: siPhp,
  wordpress: siWordpress, mysql: siMysql, postgresql: siPostgresql, postgres: siPostgresql,
  react: siReact, nextjs: siNextdotjs, nodejs: siNodedotjs, node: siNodedotjs, vue: siVuedotjs, vuejs: siVuedotjs,
  tailwind: siTailwindcss, tailwindcss: siTailwindcss, sass: siSass, jquery: siJquery,
  git: siGit, github: siGithub, figma: siFigma, python: siPython, laravel: siLaravel,
  shopify: siShopify, zapier: siZapier, make: siMake, n8n: siN8n, stripe: siStripe,
  elementor: siElementor, woocommerce: siWoocommerce, vercel: siVercel, docker: siDocker,
  googlesheets: siGooglesheets, claudecode: siClaudecode, claude: siClaudecode,
};

// Everything else gets a line icon chosen by a word in the name.
const generic = [
  [/codex|copilot|cursor/, SquareTerminal],
  [/ai-assisted|ai assisted|ai coding|agentic|\bllm\b/, BrainCircuit],
  [/highlevel|ghl|funnel/, Layers],
  [/workflow|journey|process/, Workflow],
  [/automation|crm|bot|ai\b/, Bot],
  [/api|integration/, Plug],
  [/webhook/, Webhook],
  [/support|service desk|help/, Headset],
  [/sql|database|data/, Database],
  [/email|mail/, Mail],
  [/seo|search/, Search],
];

export default function SkillIcon({ name }) {
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const brand = brands[key];
  if (brand) {
    // Very dark logos would vanish on the dark tile, so they are drawn in white.
    const dark = ["000000", "181717"].includes(brand.hex);
    return (
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill={dark ? "#ffffff" : `#${brand.hex}`}>
        <path d={brand.path} />
      </svg>
    );
  }
  const lower = name.toLowerCase();
  const Icon = generic.find(([pattern]) => pattern.test(lower))?.[1] || Code;
  return <Icon size={28} strokeWidth={1.75} aria-hidden="true" color="#f0a530" />;
}
