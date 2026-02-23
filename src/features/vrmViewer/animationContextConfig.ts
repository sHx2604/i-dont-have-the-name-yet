import { Screenplay } from "../messages/messages";

type AnimationContextRule = {
  animation: string;
  patterns: RegExp[];
  strength?: "normal" | "strong";
};

export const ANIMATION_STYLE_MODES = ["normal", "very-calm"] as const;
export type AnimationStyleMode = (typeof ANIMATION_STYLE_MODES)[number];
export const DEFAULT_ANIMATION_STYLE_MODE: AnimationStyleMode = "normal";

const CONTEXT_RULES: AnimationContextRule[] = [
  {
    animation: "goodbye",
    patterns: [
      /\b(goodbye|bye|see you|dadah|sampai jumpa|sampai nanti|selamat tinggal)\b/i,
    ],
    strength: "strong",
  },
  {
    animation: "clapping",
    patterns: [/\b(thanks|thank you|congrats|terima kasih|makasih)\b/i],
  },
  {
    animation: "thinking",
    patterns: [/\b(think|thinking|hmm|mungkin|kurasa|menurutku|sepertinya)\b/i],
  },
  {
    animation: "surprised",
    patterns: [/\b(wow|surprise|surprised|terkejut|kaget)\b/i, /!{2,}/],
    strength: "strong",
  },
  {
    animation: "sleepy",
    patterns: [/\b(sleep|sleepy|tidur|ngantuk|lelah|capek)\b/i],
    strength: "strong",
  },
];

const EXPRESSION_DEFAULT_ANIMATION: Record<Screenplay["expression"], string> = {
  angry: "angry",
  happy: "blush",
  neutral: "lookaround",
  relaxed: "relax",
  sad: "sad",
};

const EXPRESSION_VARIANTS: Partial<Record<Screenplay["expression"], string[]>> = {
  happy: ["blush", "lookaround"],
};

export type ResolvedAnimationContext = {
  animation: string;
  strength: "normal" | "strong";
};

export const resolveAnimationFromContext = (
  screenplay: Screenplay,
  mode: AnimationStyleMode = DEFAULT_ANIMATION_STYLE_MODE
): ResolvedAnimationContext => {
  const message = screenplay.talk.message.trim();
  const isQuestion = message.endsWith("?");

  for (const rule of CONTEXT_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(message))) {
      return {
        animation: rule.animation,
        strength: rule.strength ?? "normal",
      };
    }
  }

  if (mode === "very-calm") {
    switch (screenplay.expression) {
      case "relaxed":
        return { animation: "relax", strength: "normal" };
      default:
        return { animation: "lookaround", strength: "normal" };
    }
  }

  if (isQuestion) {
    return { animation: "thinking", strength: "normal" };
  }

  const variants = EXPRESSION_VARIANTS[screenplay.expression];
  if (variants && variants.length > 0) {
    const picked = variants[Math.floor(Math.random() * variants.length)];
    return { animation: picked, strength: "normal" };
  }

  return {
    animation: EXPRESSION_DEFAULT_ANIMATION[screenplay.expression] ?? "lookaround",
    strength: "normal",
  };
};
