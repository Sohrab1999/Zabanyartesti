import { type Schema, Type } from "@google/genai";

/** Structured JSON schema for `/api/ai-story` Gemini responses */
export const STORY_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    story: {
      type: Type.STRING,
      description: "Short engaging A2-level English story (80-140 words) containing all requested words.",
    },
    question: {
      type: Type.STRING,
      description: "Simple English reading comprehension question about the story.",
    },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Exactly 3 answer choices in English.",
    },
    answer: {
      type: Type.INTEGER,
      description: "Zero-based index (0, 1, or 2) of the correct option.",
    },
  },
  required: ["story", "question", "options", "answer"],
};

/** Structured JSON schema for `/api/error-analysis` Gemini responses */
export const ERROR_ANALYSIS_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    pattern: {
      type: Type.STRING,
      description: "Short Persian title (max 6 words) describing the main recurring mistake pattern.",
    },
    summary: {
      type: Type.STRING,
      description: "2-3 friendly Persian sentences explaining what the student confuses and why.",
    },
    tip: {
      type: Type.STRING,
      description: "One short memorable Persian golden tip.",
    },
    drill: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          text: {
            type: Type.STRING,
            description: "English multiple-choice practice question targeting the same weakness.",
          },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Exactly 4 answer choices.",
          },
          answer: {
            type: Type.INTEGER,
            description: "Zero-based index (0 to 3) of the correct option.",
          },
          explain: {
            type: Type.STRING,
            description: "One concise Persian explanation of the correct answer.",
          },
        },
        required: ["text", "options", "answer", "explain"],
      },
      description: "Exactly 4 targeted English drill questions.",
    },
  },
  required: ["pattern", "summary", "tip", "drill"],
};
