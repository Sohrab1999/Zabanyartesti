import { GoogleGenAI, type GenerateContentConfig, type Schema } from "@google/genai";
import { buildGeminiRequest, type ChatMessage } from "./zai-contents";

export { buildGeminiRequest, type ChatMessage };

interface ChatCompletionParams {
  messages: ChatMessage[];
  thinking?: { type?: string };
  responseMimeType?: string;
  responseSchema?: Schema;
}

interface ChatCompletionResponse {
  choices: Array<{
    message?: {
      content?: string;
    };
  }>;
}

interface TTSParams {
  input: string;
  voice?: string;
  speed?: number;
  response_format?: string;
  stream?: boolean;
}

export const GEMINI_TEXT_MODEL = "gemini-4-hydrogen";

const ALLOWED_ASR_MIMES = new Set([
  "audio/wav",
  "audio/webm",
  "audio/mp4",
  "audio/ogg",
  "audio/mpeg",
  "audio/mp3",
  "audio/aac",
  "audio/flac",
]);

export function normalizeAsrMimeType(mime?: string): string {
  if (!mime || typeof mime !== "string") return "audio/wav";
  const base = mime.split(";")[0]?.trim().toLowerCase() ?? "";
  return ALLOWED_ASR_MIMES.has(base) ? base : "audio/wav";
}

interface ASRParams {
  file_base64: string;
  mimeType?: string;
}

interface ImageGenParams {
  prompt: string;
  size?: string;
}

function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

class ZAIShim {
  static async create(): Promise<ZAIShim> {
    return new ZAIShim();
  }

  chat = {
    completions: {
      create: async (params: ChatCompletionParams): Promise<ChatCompletionResponse> => {
        const ai = getGenAI();
        if (!ai) {
          throw new Error("GEMINI_API_KEY is not configured");
        }

        const prepared = buildGeminiRequest(params.messages);
        const config: GenerateContentConfig = {};
        if (prepared.systemInstruction) {
          config.systemInstruction = prepared.systemInstruction;
        }
        if (params.responseSchema) {
          config.responseMimeType = params.responseMimeType ?? "application/json";
          config.responseSchema = params.responseSchema;
        } else if (params.responseMimeType) {
          config.responseMimeType = params.responseMimeType;
        }

        const response = await ai.models.generateContent({
          model: GEMINI_TEXT_MODEL,
          contents: prepared.contents,
          config: Object.keys(config).length > 0 ? config : undefined,
        });

        return {
          choices: [
            {
              message: {
                content: response.text ?? "",
              },
            },
          ],
        };
      },
    },
  };

  audio = {
    tts: {
      create: async (params: TTSParams): Promise<{ arrayBuffer: () => Promise<ArrayBuffer> }> => {
        const ai = getGenAI();
        if (!ai) {
          throw new Error("GEMINI_API_KEY is not configured");
        }
        const response = await ai.models.generateContent({
          model: "gemini-3.8-flash-lite-tts",
          contents: params.input,
          config: {
            responseModalities: ["AUDIO"],
          },
        });
        const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!inlineData) {
          throw new Error("No audio generated");
        }
        const buf = Buffer.from(inlineData, "base64");
        return {
          arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
        };
      },
    },
    asr: {
      create: async (params: ASRParams): Promise<{ text: string }> => {
        const ai = getGenAI();
        if (!ai) {
          throw new Error("GEMINI_API_KEY is not configured");
        }
        const response = await ai.models.generateContent({
          model: "gemini-3.5-transcribe",
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: normalizeAsrMimeType(params.mimeType),
                  data: params.file_base64,
                },
              },
              {
                text: "Transcribe the spoken English audio accurately. Output only the transcribed text.",
              },
            ],
          },
        });
        return { text: response.text?.trim() ?? "" };
      },
    },
  };

  images = {
    generations: {
      create: async (_params: ImageGenParams): Promise<{ data: Array<{ base64?: string }> }> => {
        return { data: [] };
      },
    },
  };
}

export default ZAIShim;
