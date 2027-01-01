import openai from "@/assets/brands/openai.svg";
import chatgpt from "@/assets/brands/chatgpt.svg";
import claude from "@/assets/brands/claude.svg";
import gemini from "@/assets/brands/gemini.svg";
import deepseek from "@/assets/brands/deepseek.svg";
import perplexity from "@/assets/brands/perplexity.svg";
import devin from "@/assets/brands/devin.svg";
import cursor from "@/assets/brands/cursor.svg";
import mistral from "@/assets/brands/mistral.svg";
import grok from "@/assets/brands/grok.svg";
import vercel from "@/assets/brands/vercel.svg";
import github from "@/assets/brands/github.svg";

/* Official artwork in its official dark-background colours, trimmed to one 32px-high frame so that all twelve line up.
   Where each came from: src/assets/brands/SOURCES.md. Shown for illustration only: Sage is fictional and has no link to these companies. */
export const BRANDS = [
  { name: "OpenAI", logo: openai, width: 88.491 },
  { name: "ChatGPT", logo: chatgpt, width: 100.845 },
  { name: "Claude", logo: claude, width: 91.572 },
  { name: "Google Gemini", logo: gemini, width: 88.643 },
  { name: "DeepSeek", logo: deepseek, width: 128.401 },
  { name: "Perplexity", logo: perplexity, width: 103.827 },
  { name: "Devin", logo: devin, width: 70.502 },
  { name: "Cursor", logo: cursor, width: 94.737 },
  { name: "Mistral AI", logo: mistral, width: 92.584 },
  { name: "Grok", logo: grok, width: 65.599 },
  { name: "Vercel", logo: vercel, width: 82.548 },
  { name: "GitHub", logo: github, width: 89.638 },
];
