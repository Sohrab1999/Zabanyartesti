/** اتحاد هدف‌های بازیابی آفلاین برای تمام مباحث ثبت‌شده (حفظ سقف خطوط module-types.ts). */
import type { Grade7RetrievalTargetTense } from "./retrieval-target-types-grade-7";
import type { Grade8RetrievalTargetTense } from "./retrieval-target-types-grade-8";
import type { Grade9RetrievalTargetTense } from "./retrieval-target-types-grade-9"; import type { SupplementaryRetrievalTargetTense } from "./retrieval-target-types-supplementary";
export type RetrievalTargetTense =
  | "present-simple" | "present-continuous" | "past-simple-affirmative" | "past-simple-negative" | "past-simple-question"
  | "future-will" | "future-going-to" | "future-timetable" | "nouns-jamersak-phrase" | "nouns-exception-plural"
  | "adjectives-equality" | "adjectives-comparative-intensifier" | "adjectives-superlative"
  | "past-continuous-interrupted" | "past-continuous-parallel"
  | "reflexive-by-self" | "reflexive-lets-ourselves"
  | "state-action-stative" | "state-action-dynamic"
  | "modals-should-advice" | "modals-cant-deduction" | "modals-did-have-to"
  | "prepositions-time-scale" | "prepositions-place-route" | "prepositions-zero-time"
  | "adverbs-irregular-manner" | "adverbs-linking-adjective"
  | "g11-1-1-measure-units" | "g11-1-1-news-singular-verb"
  | "g11-1-2-one-of" | "g11-1-2-very-little" | "g11-1-2-a-lot-adverb" | "g11-1-2-times-vs-time"
  | "g11-1-3-number-adj-word-order" | "g11-1-3-how-many-measure"
  | "g11-2-1-since-clause" | "g11-2-1-past-vs-perfect" | "g11-2-1-for-negative"
  | "g11-2-2-separable-pronoun" | "g11-2-2-inseparable-object" | "g11-2-2-noun-vs-pronoun-pair"
  | "g11-2-3-subject-agreement" | "g11-2-3-prep-or-verb" | "g11-2-3-sensory-or-complement"
  | "g11-3-1-basic-swap" | "g11-3-1-main-variants" | "g11-3-1-if-variants-question"
  | "g11-3-2-ed-ing-contrast" | "g11-3-2-human-ing" | "g11-3-2-linking-verb"
  | "g11-3-3-infinitive-neg-purpose" | "g11-3-3-make-let-help" | "g11-3-3-stop-contrast"
  | "g12-1-1-tense-passive" | "g12-1-1-intransitive-active" | "g12-1-1-special-passive"
  | "g12-1-2-polar-indef" | "g12-1-2-imp-lets" | "g12-1-2-have-mental"
  | "g12-1-3-verb-noun" | "g12-1-3-adj-noun" | "g12-1-3-prep-idiom"
  | "g12-1-4-so-for-compound" | "g12-1-4-nor-inversion" | "g12-1-4-correlative-yet-although"
  | "g12-2-1-core-possession" | "g12-2-1-prep-comma-what" | "g12-2-1-where-reduced"
  | "g12-2-2-second-were" | "g12-2-2-inversion-type3" | "g12-2-2-unless-tag-alt"
  | "g12-2-3-topic-sentence" | "g12-2-3-supporting-coherence" | "g12-2-3-concluding-sentence"
  | "g12-3-1-before-after-order" | "g12-3-1-passive-question" | "g12-3-1-tense-contrast-since-while"
  | "g12-3-2-core-modal-passive" | "g12-3-2-parallel-and-phrasal" | "g12-3-2-have-to-and-neg-question"
  | Grade7RetrievalTargetTense | Grade8RetrievalTargetTense | Grade9RetrievalTargetTense | SupplementaryRetrievalTargetTense;
