export type PersonaId = "stranger" | "classmate" | "traveler";
export type Level = "A2" | "B1";
export type PersonaIconKey = "map-pin" | "graduation-cap" | "compass";

export interface PersonaDef {
  id: PersonaId;
  iconKey: PersonaIconKey;
  nameFa: string;
  descFa: string;
  welcome: string;
  starters: string[];
  hoverClass: string;
  accentClass: string;
}

const TIP_MARKER = "\uD83D\uDCA1";

export const PERSONAS: PersonaDef[] = [
  {
    id: "stranger",
    iconKey: "map-pin",
    nameFa: "غریبهٔ مهربان (سم)",
    descFa: "سم در ایستگاه اتوبوس و صف نانوایی سرت را می‌بیند — دربارهٔ هوا، موسیقی و آخر هفته گپ می‌زند.",
    welcome:
      "Hi there! I'm Sam — isn't it a lovely day?\n(سلام! من سم هستم — امروز هوا فوق‌العاده نیست؟)",
    starters: [
      "Hi Sam! How are you today?",
      "What kind of music do you like?",
      "What do you do on weekends?",
    ],
    hoverClass: "hover:border-emerald-500/60 hover:shadow-emerald-500/15",
    accentClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  {
    id: "classmate",
    iconKey: "graduation-cap",
    nameFa: "هم‌کلاسی (میا)",
    descFa: "میا هم‌کلاسی توست — دربارهٔ تکلیف، امتحان فردا و پروژهٔ انگلیسی با هم حرف می‌زنید.",
    welcome:
      "Hey! I'm Mia — did you finish our English homework?\n(سلام! من میا هستم — تکلیف انگلیسی‌مان را انجام دادی؟)",
    starters: [
      "Hey Mia! How was your day?",
      "What did we have for homework?",
      "Can we study for the exam together?",
    ],
    hoverClass: "hover:border-amber-500/60 hover:shadow-amber-500/15",
    accentClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  },
  {
    id: "traveler",
    iconKey: "compass",
    nameFa: "مسافر (لئو)",
    descFa: "لئو اولین بار به شهر تو آمده — دربارهٔ غذاها، جاذبه‌ها و راه‌ها از تو می‌پرسد.",
    welcome:
      "Hello! I'm Leo — it's my first day in your city!\n(سلام! من لئو هستم — امروز اولین روز من در شهر توست!)",
    starters: [
      "Welcome to Iran, Leo!",
      "What food should I try first?",
      "How can I get to your hotel?",
    ],
    hoverClass: "hover:border-teal-500/60 hover:shadow-teal-500/15",
    accentClass: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
  },
];

export function enLineOf(content: string): string {
  return content.split(TIP_MARKER)[0].split("\n")[0].trim();
}
