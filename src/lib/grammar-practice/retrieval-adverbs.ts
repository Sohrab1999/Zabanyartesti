/**
 * بررسی‌کنندهٔ ساختاری آفلاین و قاعده‌محور برای تمرین بازیابی ۲جمله‌ای
 * در مبحث قیدهای حالت (`vision-one:l4-g3`): قید بی‌قاعده + فعل ربطی با صفت.
 */

import type { RetrievalCheckItem, RetrievalSentenceFeedback } from "./retrieval-checker";
import type { RetrievalPromptField } from "./types";

const IRREGULAR_ADVERB_RE = /\b(?:well|fast|hard|late|early|high|long|straight)\b/i;
const NOUN_PHRASE_MODIFIER_RE =
  /\b(?:a|an|the|my|your|his|her|our|their|this|that)\s+(?:fast|hard|late|early|high|long|straight)\s+[a-z]{2,}\b/gi;

const REGULARIZED_IRREGULAR_TRAP_RE = /\b(?:fastly|goodly|friendlyly|hardly|lately)\b/i;

const ACTION_WITH_ADJ_TRAP_RE =
  /\b(?:speak|speaks|spoke|write|writes|wrote|drive|drives|drove|work|works|worked|answer|answers|answered|play|plays|played|run|runs|ran|sing|sings|sang|study|studies|studied)\b[^.!?]{0,28}\b(?:good|polite|quick|quiet|slow)\b(?![\s-]+[a-z]{2,}\b)/i;

const ADVERB_BETWEEN_VERB_OBJECT_RE =
  /\b(?:speak|speaks|spoke|write|writes|wrote|help|helps|helped|answer|answers|answered|drive|drives|drove|read|reads|solve|solves|solved|clean|cleans|cleaned)\s+(?:well|fast|hard|politely|generously|carefully|slowly|quickly|quietly|happily|easily)\s+(?:english|persian|french|arabic|novels|stories|books|poor|people|the|my|his|her|our|their|all|his|her|this|that|these|those|cars|questions|homework|lessons)\b/i;

const LINKING_VERB_RE =
  /\b(?:am|is|are|was|were|look|looks|looked|smell|smells|smelled|taste|tastes|tasted|seem|seems|seemed|feel|feels|felt|sound|sounds|sounded|become|becomes|became)\b/i;

const LINKING_WITH_ADJ_RE =
  /\b(?:am|is|are|was|were|look|looks|looked|smell|smells|smelled|taste|tastes|tasted|seem|seems|seemed|feel|feels|felt|sound|sounds|sounded)\s+(?:so\s+|very\s+|really\s+|quite\s+|too\s+|always\s+)?(?:delicious|happy|good|friendly|tired|nice|great|fresh|warm|cold|sad|angry|quiet|polite|kind|wonderful|interesting|beautiful|sweet|bad|hot|tasty|lovely|calm|excited|nervous|safe|strong|weak|healthy|smart|clean|busy)\b/i;

const LINKING_WITH_ADVERB_TRAP_RE =
  /\b(?:am|is|are|was|were|look|looks|looked|smell|smells|smelled|taste|tastes|tasted|seem|seems|seemed|feel|feels|felt|sound|sounds|sounded)\s+(?:so\s+|very\s+|really\s+|quite\s+)?(?:deliciously|happily|nicely|sadly|angrily|quietly|politely|kindly|wonderfully|beautifully|sweetly|badly|warmly|calmly|friendlyly|goodly|fastly|slowly|quickly|easily)\b|\b(?:smell|smells|smelled|taste|tastes|tasted|sound|sounds|sounded)\s+(?:so\s+|very\s+|really\s+)?well\b/i;

function hasAdverbialIrregular(lower: string): boolean {
  const withoutNounPhrases = lower.replace(NOUN_PHRASE_MODIFIER_RE, " ");
  return IRREGULAR_ADVERB_RE.test(withoutNounPhrases);
}

/** بررسی ساختاری جملهٔ بازیابی قیدهای حالت (`l4-g3`) */
export function checkAdverbsRetrievalSentence(
  sentence: string,
  lower: string,
  field: RetrievalPromptField,
  disclaimerFa: string,
): RetrievalSentenceFeedback {
  const words = sentence.split(/\s+/).filter(Boolean);
  const hasCompleteFrame = words.length >= 4;
  const checks: RetrievalCheckItem[] = [];

  if (field.targetTense === "adverbs-irregular-manner") {
    const hasIrregular = hasAdverbialIrregular(lower);
    const hasRegTrap = REGULARIZED_IRREGULAR_TRAP_RE.test(lower);
    const hasAdjTrap = ACTION_WITH_ADJ_TRAP_RE.test(lower);
    const hasBetweenTrap = ADVERB_BETWEEN_VERB_OBJECT_RE.test(lower);
    const noStructuralError = !hasRegTrap && !hasAdjTrap && !hasBetweenTrap;

    checks.push(
      {
        id: "adv-irregular-cue",
        labelFa: "کاربرد قید حالت بی‌قاعده (well / fast / hard / late / early)",
        passed: hasIrregular,
        severity: hasIrregular ? "pass" : "hint",
        feedbackFa: hasIrregular
          ? "قید حالت بی‌قاعده (مانند well، fast، hard یا late) به‌درستی برای توصیف فعل به کار رفته است."
          : "پیشنهاد: یک قید حالت بی‌قاعده از جدول منبع (well، fast، hard، late یا early) در کنار فعل کنشی بیاورید؛ مثلاً My sister speaks English well.",
      },
      {
        id: "adv-irregular-clean",
        labelFa: "پرهیز از خطای fastly / goodly، صفت به‌جای قید و شکستن فعل+مفعول",
        passed: noStructuralError,
        severity: noStructuralError ? "pass" : "hint",
        feedbackFa: hasRegTrap
          ? "دقت کنید: شکل‌های fastly / goodly وجود ندارند و hardly (به‌ندرت) یا lately (اخیراً) معنای متفاوت دارند؛ از well / fast / hard / late استفاده کنید."
          : hasBetweenTrap
            ? "قید حالت هرگز بین فعل و مفعول قرار نمی‌گیرد (مثلاً She speaks English well ✓، نه She speaks well English ✗)."
            : hasAdjTrap
              ? "پس از فعل کنشی (speak / write / drive / answer) باید قید حالت بیاید نه صفت (مثلاً well به‌جای good)."
              : "هیچ خطای ساختگی، صفت به‌جای قید یا شکستن فعل و مفعول دیده نشد.",
      },
      {
        id: "adv-irregular-complete",
        labelFa: "ساختار کامل جملهٔ انگلیسی",
        passed: hasCompleteFrame,
        severity: hasCompleteFrame ? "pass" : "hint",
        feedbackFa: hasCompleteFrame
          ? "جملهٔ کامل و روشن با قید حالت بی‌قاعده نوشته شده است."
          : "برای تثبیت بهتر، جملهٔ کامل‌تری (حداقل ۴ واژه) با فاعل، فعل کنشی و قید بنویسید.",
      },
    );
  } else {
    const hasLinkingVerb = LINKING_VERB_RE.test(lower);
    const hasLinkingAdj = LINKING_WITH_ADJ_RE.test(lower);
    const hasAdverbTrap = LINKING_WITH_ADVERB_TRAP_RE.test(lower);

    checks.push(
      {
        id: "adv-linking-adj",
        labelFa: "ساختار فعل ربطی + صفت (look / smell / taste / seem / feel / be + adj)",
        passed: hasLinkingVerb && hasLinkingAdj,
        severity: hasLinkingVerb && hasLinkingAdj ? "pass" : "hint",
        feedbackFa: hasLinkingVerb && hasLinkingAdj
          ? "فعل ربطی همراه با صفت مناسب (مانند smells delicious یا looks friendly) به‌درستی در جمله به کار رفته است."
          : "پیشنهاد: پس از یکی از افعال ربطی (looks / smells / tastes / seems / feels / is) یک صفت مناسب مانند delicious، happy، good یا friendly بنویسید.",
      },
      {
        id: "adv-linking-no-ly",
        labelFa: "نبود قید -ly پس از فعل ربطی (نکتهٔ کنکوری خط ۴۲۷)",
        passed: !hasAdverbTrap,
        severity: hasAdverbTrap ? "hint" : "pass",
        feedbackFa: hasAdverbTrap
          ? "طبق نکتهٔ کنکوری منبع، بعد از افعال ربطی (taste / smell / look / seem / feel / be) صفت می‌آید نه قید -ly (مثلاً tastes delicious ✓، نه tastes deliciously ✗)."
          : "هیچ قید -ly نادرستی بعد از فعل ربطی دیده نشد.",
      },
      {
        id: "adv-linking-complete",
        labelFa: "ساختار کامل جملهٔ انگلیسی",
        passed: hasCompleteFrame,
        severity: hasCompleteFrame ? "pass" : "hint",
        feedbackFa: hasCompleteFrame
          ? "جملهٔ کامل و طبیعی با فعل ربطی و صفت نوشته شده است."
          : "برای تثبیت بهتر، جملهٔ کامل‌تری (حداقل ۴ واژه) با فاعل، فعل ربطی و صفت بنویسید.",
      },
    );
  }

  return {
    fieldId: field.id,
    sentence,
    isReady: checks.every((c) => c.passed),
    checks,
    disclaimerFa,
  };
}
