import {
  CONVERSATIONAL_FILLER_WORDS,
  FOLLOW_UP_PHRASES,
  PROCEDURE_TRIGGER_WORDS,
  RESOURCE_KEYWORD_GROUPS,
  RESOURCE_STRIP_WORDS,
} from "./academicAliases.ts";
import { normalizeAssistantText, tokenizeNormalized } from "./arabicNormalizer.ts";
import type { IntentType, ResourceType } from "./types.ts";

export type DetectedIntent = {
  intent: IntentType;
  resourceType?: ResourceType;
  isResourceOnlyQuery: boolean;
  isFollowUp: boolean;
  isProcedureQuery: boolean;
  isExamScheduleQuery: boolean;
};

function containsPhrase(normalizedQuery: string, phrase: string): boolean {
  const normPhrase = normalizeAssistantText(phrase);
  if (!normPhrase) return false;
  return ` ${normalizedQuery} `.includes(` ${normPhrase} `);
}

export function detectIntent(question: string): DetectedIntent {
  const normalized = normalizeAssistantText(question);
  const tokens = tokenizeNormalized(normalized);

  // Guard: questions about exam schedules/dates ("مواعيد الامتحانات") are unsupported
  // and must not be confused with past exam papers.
  const isExamScheduleQuery =
    tokens.some(
      (t) => t === "مواعيد" || t === "موعد" || t === "تاريخ" || t === "امتي" || t === "متي",
    ) && tokens.some((t) => t.startsWith("امتحان") || t === "ميدتيرم" || t === "فاينل");

  let matchedResource: { type: ResourceType; intent: IntentType } | undefined;
  for (const group of RESOURCE_KEYWORD_GROUPS) {
    if (group.keywords.some((kw) => containsPhrase(normalized, kw))) {
      matchedResource = { type: group.type, intent: group.intent };
      break;
    }
  }

  const isProcedureQuery = PROCEDURE_TRIGGER_WORDS.some((word) => containsPhrase(normalized, word));

  const isFollowUp = FOLLOW_UP_PHRASES.some((phrase) => containsPhrase(normalized, phrase));

  // Determine whether the query contains any meaningful non-filler, non-resource tokens
  const remainingTokens = tokens.filter(
    (token) =>
      !CONVERSATIONAL_FILLER_WORDS.has(token) &&
      !RESOURCE_STRIP_WORDS.has(token) &&
      token.length > 0,
  );

  const isResourceOnlyQuery =
    Boolean(matchedResource) && remainingTokens.length === 0 && !isExamScheduleQuery;

  let intent: IntentType = "subject_search";
  if (isExamScheduleQuery) {
    intent = "unknown";
  } else if (isProcedureQuery && !matchedResource) {
    intent = "procedure_guide";
  } else if (matchedResource) {
    intent = matchedResource.intent;
  }

  const result: DetectedIntent = {
    intent,
    isResourceOnlyQuery,
    isFollowUp,
    isProcedureQuery,
    isExamScheduleQuery,
  };
  if (matchedResource) {
    result.resourceType = matchedResource.type;
  }
  return result;
}

/**
 * Strips conversational filler words (and optionally resource keywords)
 * to isolate the target subject name from a natural student question.
 */
export function extractSubjectCandidateText(
  normalizedQuery: string,
  stripResourceWords: boolean,
): string {
  const tokens = tokenizeNormalized(normalizedQuery);
  const filtered = tokens.filter((token) => {
    if (CONVERSATIONAL_FILLER_WORDS.has(token)) return false;
    if (stripResourceWords && RESOURCE_STRIP_WORDS.has(token)) return false;
    return true;
  });
  return filtered.join(" ").trim();
}
