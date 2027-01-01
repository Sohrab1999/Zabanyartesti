export interface ChatMessage {
  role: "system" | "assistant" | "user";
  content: string;
}

export interface GeminiTextPart {
  text: string;
}

export interface GeminiContentTurn {
  role: "user" | "model";
  parts: GeminiTextPart[];
}

export interface PreparedGeminiRequest {
  systemInstruction?: string;
  contents: GeminiContentTurn[];
}

/**
 * Converts chat messages into structured multi-turn Gemini `contents`
 * (`role: "user" | "model"`) plus extracted `systemInstruction`.
 * Consecutive turns with the same role are merged so Gemini never rejects
 * adjacent same-role entries.
 */
export function buildGeminiRequest(messages: readonly ChatMessage[]): PreparedGeminiRequest {
  const systemParts: string[] = [];
  const turns: GeminiContentTurn[] = [];

  messages.forEach((msg, idx) => {
    const text = typeof msg.content === "string" ? msg.content.trim() : "";
    if (!text) return;

    if (msg.role === "system" || (idx === 0 && msg.role === "assistant")) {
      systemParts.push(text);
      return;
    }

    const geminiRole: "user" | "model" = msg.role === "assistant" ? "model" : "user";
    const prev = turns[turns.length - 1];
    if (prev && prev.role === geminiRole) {
      prev.parts.push({ text });
    } else {
      turns.push({ role: geminiRole, parts: [{ text }] });
    }
  });

  if (turns.length === 0) {
    turns.push({ role: "user", parts: [{ text: "Hello" }] });
  }

  return {
    systemInstruction: systemParts.length > 0 ? systemParts.join("\n\n") : undefined,
    contents: turns,
  };
}
