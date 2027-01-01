import type { ComponentType } from "react";
import { ArchFigure, MatrixFigure, TalkFigure } from "./figures";

export interface Script {
  id: string;
  title: string;
  kind: string;
  prompt: string;
  steps: { title: string; note: string }[];
  /** Paragraphs, with the figure placed between them */
  before: string[];
  figure: ComponentType;
  after: string[];
  sources: string[];
}

/** Written by hand for this page. Nothing here is generated while you watch. */
export const SCRIPTS: Script[] = [
  {
    id: "bridges",
    title: "Old bridges, new bridges",
    kind: "Research",
    prompt: "Why do some old bridges outlast new ones?",
    steps: [
      { title: "Question the premise", note: "We only see the old bridges that survived. The weak ones are gone, which flatters the past." },
      { title: "Compare the structures", note: "Stone arches work by being squeezed. Steel can also be pulled, but it rusts." },
      { title: "Check what changed", note: "Early builders could not calculate loads closely, so they used far more material than they needed." },
      { title: "Weigh the answer", note: "Two causes are physical and one is a bias in what we notice. The answer needs all three." },
    ],
    before: [
      "Partly because you are only seeing the winners. Weak old bridges fell or were replaced long ago, so the ones still standing make the past look better built than it was.",
      "The survivors do have a real advantage. An arch turns weight into a squeeze that runs down to the ground, and stone is very good at being squeezed.",
    ],
    figure: ArchFigure,
    after: ["It also has no steel inside to rust. Most modern bridges trade that permanence for longer spans, lower cost and a planned lifespan."],
    sources: ["Arch mechanics, textbook", "Survivorship bias, explainer", "Design life, standard"],
  },
  {
    id: "billing",
    title: "Rewrite or keep patching",
    kind: "Reasoning",
    prompt: "Our billing service is a mess. Rewrite it, or keep patching?",
    steps: [
      { title: "Name what is failing", note: "The code is hard to change safely. That is a different problem from the code being wrong." },
      { title: "List the real options", note: "There is a third route between the two in the question: replace it one slice at a time." },
      { title: "Test against regret", note: "Which choice is worst if the plan turns out to be wrong halfway through?" },
      { title: "Pick a first move", note: "Choose the smallest slice that proves the approach. Invoices touch the fewest other parts." },
    ],
    before: ["Neither, at first. Rewrites go wrong when nobody can say exactly what the old system does, and today that knowledge is scattered across the patches. I compared three routes on what you would regret most."],
    figure: MatrixFigure,
    after: ["Start with invoices. Put a thin layer in front of the old service, move that one job behind it, and run both until the totals match. Then decide on the rest."],
    sources: ["Your repository, billing", "Incident notes", "Team discussion"],
  },
  {
    id: "talk",
    title: "A talk about attention",
    kind: "Creativity",
    prompt: "Turn my rough notes into a ten minute talk about attention.",
    steps: [
      { title: "Read the notes", note: "Mostly fragments. Three stories, one strong image and a list about phones." },
      { title: "Find the thread", note: "The word “budget” keeps returning, usually beside the best lines." },
      { title: "Cut what repeats", note: "The list about phones makes the same point as the radio story, with less charm." },
      { title: "Fit ten minutes", note: "Open on a story, spend the most time in the middle, and leave a full minute to land." },
    ],
    before: ["Your notes keep returning to one idea: attention is less like a spotlight and more like a budget. I built the talk around that, and let the stories carry it."],
    figure: TalkFigure,
    after: ["I left out the list about phones. Your grandmother’s radio already makes the point, and people will remember the radio."],
    sources: ["Notes, attention", "Voice memo, transcript", "Draft opening"],
  },
];
