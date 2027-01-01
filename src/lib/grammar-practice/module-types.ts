/**
 * تایپ‌های ماژولار برای چرخه‌های مورد ویژه، کارت بازآموزی (با نمودار تصمیم‌گیری ۳شاخه‌ای)
 * و تمرین بازیابی آفلاین در موتور تمرین گرامر.
 */

import type { RetrievalTargetTense } from "./retrieval-target-types";
import type { PracticeItem, PracticeOrigin } from "./types";

export type { RetrievalTargetTense };

export interface SpecialCaseComparison {
  generalEn: string;
  specialEn: string;
  noteFa: string;
  origin: PracticeOrigin;
}

export interface SpecialCaseModule {
  id: string;
  titleFa: string;
  sourceRefFa: string;
  generalRuleFa: string;
  specialConditionFa: string;
  generalLabelFa?: string;
  specialLabelFa?: string;
  comparisons: readonly SpecialCaseComparison[];
  diagnosticItem: PracticeItem;
  focusedHintFa: string;
  consolidationItems: readonly PracticeItem[];
}

export interface RemediationComparisonRow {
  leftTitleFa: string;
  leftFormulaEn: string;
  rightTitleFa: string;
  rightFormulaEn: string;
  noteFa: string;
}

export interface RemediationDecisionBranch {
  conditionFa: string;
  choiceEn: string;
  cuesFa: string;
  exampleEn: string;
}

export interface RemediationReferenceAction {
  labelFa: string;
  viewId: "verbs";
}

export interface RemediationSequenceStep {
  badgeFa: string;
  labelFa: string;
  exampleEn: string;
}

export interface RemediationSequenceStrip {
  titleFa: string;
  directionHintFa: string;
  steps: readonly RemediationSequenceStep[];
}

export interface RemediationPack {
  triggerAfterConsecutive: number;
  titleFa: string;
  decisionBranches?: readonly RemediationDecisionBranch[];
  sequenceStrip?: RemediationSequenceStrip;
  comparisonRows: readonly RemediationComparisonRow[];
  reinforcementItemIds: readonly string[];
  referenceAction?: RemediationReferenceAction;
}

export interface RetrievalPromptField {
  id: string;
  labelFa: string;
  placeholderEn: string;
  requiredCues: readonly string[];
  targetTense: RetrievalTargetTense;
}

export interface RetrievalPromptConfig {
  titleFa: string;
  instructionsFa: string;
  prompts: readonly RetrievalPromptField[];
}

export interface CompletionRule {
  minCorrect: number;
  minDistinctFormats: number;
  requireSpecialCase: boolean;
}
