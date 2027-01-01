import type { VoiceAccent } from "./voice-helpers";

/**
 * فهرست صداهای رسمی انگلیسی (بریتیش و امریکن) از مخزن عمومی `gradium/phonon-voices`.
 * هر پروفایل صوتی حدود ۲۵۰ کیلوبایت است و فقط هنگام انتخاب کاربر واکشی و در کش مرورگر ذخیره می‌شود.
 */

export interface PhononCatalogVoice {
  id: string;
  name: string;
  accent: VoiceAccent;
  gender: "female" | "male";
  labelFa: string;
  url: string;
}

const VOICE_BASE = "https://huggingface.co/gradium/phonon-voices/resolve/main";

export const PHONON_VOICE_CATALOG: readonly PhononCatalogVoice[] = [
  { id: "uk-maeve", name: "Maeve", accent: "uk", gender: "female", labelFa: "Maeve — بریتیش · زن", url: `${VOICE_BASE}/voices/6PWnV0Nq4wu7RVBT.safetensors` },
  { id: "uk-freya", name: "Freya", accent: "uk", gender: "female", labelFa: "Freya — بریتیش · زن", url: `${VOICE_BASE}/voices/GgfEkEJtxZR7gnpy.safetensors` },
  { id: "uk-pippa", name: "Pippa", accent: "uk", gender: "female", labelFa: "Pippa — بریتیش · زن", url: `${VOICE_BASE}/voices/uem82D50GRv2Dwma.safetensors` },
  { id: "uk-alfie", name: "Alfie", accent: "uk", gender: "male", labelFa: "Alfie — بریتیش · مرد", url: `${VOICE_BASE}/voices/X6NceqF285Gr04gb.safetensors` },
  { id: "uk-hugh", name: "Hugh", accent: "uk", gender: "male", labelFa: "Hugh — بریتیش · مرد", url: `${VOICE_BASE}/voices/YyKcxPG7iIgS3jsK.safetensors` },
  { id: "uk-edwin", name: "Edwin", accent: "uk", gender: "male", labelFa: "Edwin — بریتیش · مرد", url: `${VOICE_BASE}/voices/zUCxzrOrugTSis03.safetensors` },
  { id: "us-zoey", name: "Zoey", accent: "us", gender: "female", labelFa: "Zoey — امریکن · زن", url: `${VOICE_BASE}/voices/NbpkqMVS3CJeq2j8.safetensors` },
  { id: "us-juniper", name: "Juniper", accent: "us", gender: "female", labelFa: "Juniper — امریکن · زن", url: `${VOICE_BASE}/voices/NIWIOv5vTi5eRMj8.safetensors` },
  { id: "us-everly", name: "Everly", accent: "us", gender: "female", labelFa: "Everly — امریکن · زن", url: `${VOICE_BASE}/voices/vjFyp2BcCyTlUmYb.safetensors` },
  { id: "us-easton", name: "Easton", accent: "us", gender: "male", labelFa: "Easton — امریکن · مرد", url: `${VOICE_BASE}/voices/LMDIYE0Oa377Qh6Z.safetensors` },
  { id: "us-micah", name: "Micah", accent: "us", gender: "male", labelFa: "Micah — امریکن · مرد", url: `${VOICE_BASE}/voices/40QrMVgAxFiUnP9f.safetensors` },
  { id: "us-trevor", name: "Trevor", accent: "us", gender: "male", labelFa: "Trevor — امریکن · مرد", url: `${VOICE_BASE}/voices/0zLApsZfVLLNaEGl.safetensors` },
];

export function findPhononCatalogVoice(id: string): PhononCatalogVoice | undefined {
  return PHONON_VOICE_CATALOG.find((v) => v.id === id);
}
