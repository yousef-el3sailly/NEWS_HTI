import { ACADEMIC_SUBJECTS } from "./academicSubjects.ts";
import {
  normalizeArabicToken,
  normalizeAssistantText,
  tokenizeNormalized,
} from "./arabicNormalizer.ts";
import { extractSubjectCandidateText } from "./intentMatcher.ts";
import type { AcademicSubject } from "./types.ts";

export type SubjectMatchOutcome =
  | { status: "matched"; subject: AcademicSubject; score: number }
  | { status: "ambiguous"; candidates: AcademicSubject[] }
  | { status: "none" };

type IndexedSubject = {
  subject: AcademicSubject;
  normName: string;
  nameTokens: string[];
  nameStemTokens: string[];
  normAliases: string[];
  aliasTokenSets: string[][];
  keywordTokens: string[];
  allKnownStemTokens: Set<string>;
};

const indexedSubjects: IndexedSubject[] = ACADEMIC_SUBJECTS.map((subject) => {
  const normName = normalizeAssistantText(subject.name);
  const nameTokens = tokenizeNormalized(normName);
  const nameStemTokens = nameTokens.map(normalizeArabicToken);
  const normAliases = subject.aliases.map(normalizeAssistantText).filter(Boolean);
  const aliasTokenSets = normAliases.map((alias) =>
    tokenizeNormalized(alias).map(normalizeArabicToken),
  );
  const keywordTokens = subject.keywords
    .map((kw) => normalizeArabicToken(normalizeAssistantText(kw)))
    .filter(Boolean);

  const allKnownStemTokens = new Set<string>([
    ...nameStemTokens,
    ...aliasTokenSets.flat(),
    ...keywordTokens,
  ]);

  return {
    subject,
    normName,
    nameTokens,
    nameStemTokens,
    normAliases,
    aliasTokenSets,
    keywordTokens,
    allKnownStemTokens,
  };
});

// Single-word tokens too generic on their own to identify a subject without context
const GENERIC_SUBJECT_WORDS = new Set([
  "اداره",
  "نظم",
  "معلومات",
  "اعمال",
  "مبادي",
  "اساسيات",
  "تحليل",
  "تصميم",
  "تطبيقات",
  "تنميه",
  "تدريب",
  "طرق",
  "اساليب",
  "لغه",
]);

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1).fill(0);

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= b.length; j += 1) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min((curr[j - 1] ?? 0) + 1, (prev[j] ?? 0) + 1, (prev[j - 1] ?? 0) + cost);
    }
    for (let j = 0; j <= b.length; j += 1) {
      prev[j] = curr[j] ?? 0;
    }
  }

  return prev[b.length] ?? 0;
}

function isFuzzyTokenMatch(queryToken: string, targetToken: string): boolean {
  if (queryToken === targetToken) return true;
  const maxLen = Math.max(queryToken.length, targetToken.length);
  const minLen = Math.min(queryToken.length, targetToken.length);
  if (minLen < 4) return false;
  const dist = levenshtein(queryToken, targetToken);
  if (maxLen <= 6) return dist <= 1;
  return dist <= 2;
}

function scoreCandidate(candidateText: string, entry: IndexedSubject): number {
  if (!candidateText) return 0;
  const queryTokens = tokenizeNormalized(candidateText);
  const queryStems = queryTokens.map(normalizeArabicToken);
  if (queryStems.length === 0) return 0;

  const joinedStems = queryStems.join(" ");
  const entryJoinedStems = entry.nameStemTokens.join(" ");

  // Tier 1: Exact subject name match (raw normalized or stem-normalized)
  if (candidateText === entry.normName || joinedStems === entryJoinedStems) {
    return 100;
  }

  // Tier 2: Exact alias match
  for (let i = 0; i < entry.normAliases.length; i += 1) {
    const alias = entry.normAliases[i] ?? "";
    const aliasStems = (entry.aliasTokenSets[i] ?? []).join(" ");
    if (candidateText === alias || joinedStems === aliasStems) {
      return 92;
    }
  }

  // Tier 3: Multi-word phrase containment (only when the matched phrase covers >= 75% of query words)
  if (
    entry.nameTokens.length >= 2 &&
    candidateText.includes(entry.normName) &&
    entry.nameTokens.length / queryTokens.length >= 0.75
  ) {
    return 84 + Math.min(entry.nameTokens.length, 4);
  }
  for (const alias of entry.normAliases) {
    const aliasWords = alias.split(" ").filter(Boolean);
    if (
      aliasWords.length >= 2 &&
      ` ${candidateText} `.includes(` ${alias} `) &&
      aliasWords.length / queryTokens.length >= 0.75
    ) {
      return 80 + Math.min(aliasWords.length, 4);
    }
  }

  // Tier 4: Token overlap against subject name & aliases
  const scoreAgainstTarget = (targetStems: string[], baseWeight: number): number => {
    if (targetStems.length === 0) return 0;
    let exactMatches = 0;
    let fuzzyMatches = 0;
    let unmatchedQueryTokens = 0;

    for (const qStem of queryStems) {
      if (targetStems.includes(qStem)) {
        exactMatches += 1;
      } else if (targetStems.some((tStem) => isFuzzyTokenMatch(qStem, tStem))) {
        fuzzyMatches += 1;
      } else if (!entry.allKnownStemTokens.has(qStem)) {
        unmatchedQueryTokens += 1;
      }
    }

    const totalMatched = exactMatches + fuzzyMatches;
    if (totalMatched === 0) return 0;

    // Require high query coverage so unknown extra qualifiers ("محاسبة دولية") don't falsely match
    const queryCoverage = totalMatched / queryStems.length;
    if (queryStems.length >= 2 && queryCoverage < 0.65) return 0;
    if (queryStems.length === 1 && unmatchedQueryTokens > 0) return 0;

    // Prevent overly generic single-word queries ("نظم", "اداره") from matching arbitrarily
    if (queryStems.length === 1 && GENERIC_SUBJECT_WORDS.has(queryStems[0] ?? "")) {
      return 0;
    }

    const targetCoverage = totalMatched / targetStems.length;
    const exactBonus = exactMatches * 14 + fuzzyMatches * 8;
    const fullTargetBonus = totalMatched === targetStems.length ? 12 : 0;
    const coverageBonus = queryCoverage * 24 + targetCoverage * 22 + fullTargetBonus;
    const unmatchedPenalty = unmatchedQueryTokens * 22;

    return Math.round(baseWeight + exactBonus + coverageBonus - unmatchedPenalty);
  };

  let bestScore = scoreAgainstTarget(entry.nameStemTokens, 10);

  for (const aliasStems of entry.aliasTokenSets) {
    bestScore = Math.max(bestScore, scoreAgainstTarget(aliasStems, 6));
  }

  // Tier 5: Keywords support (only when query already matches multiple keywords or 1 specific non-generic keyword)
  if (bestScore < 50 && queryStems.length >= 2) {
    let kwHits = 0;
    for (const qStem of queryStems) {
      if (entry.keywordTokens.includes(qStem)) kwHits += 1;
    }
    if (kwHits >= 2 && kwHits / queryStems.length >= 0.7) {
      bestScore = Math.max(bestScore, 48 + kwHits * 6);
    }
  }

  return bestScore;
}

export function matchAcademicSubject(rawQuery: string): SubjectMatchOutcome {
  const normalized = normalizeAssistantText(rawQuery);
  if (!normalized) return { status: "none" };

  // Evaluate both BEFORE and AFTER stripping resource words so subjects containing
  // words like "مراجعة" ("مراجعة النظم الإلكترونية") match at Tier 1.
  const withoutFillers = extractSubjectCandidateText(normalized, false);
  const withoutResources = extractSubjectCandidateText(normalized, true);

  if (!withoutFillers && !withoutResources) return { status: "none" };

  const scored = indexedSubjects
    .map((entry) => {
      const s1 = scoreCandidate(withoutFillers, entry);
      const s2 =
        withoutResources && withoutResources !== withoutFillers
          ? scoreCandidate(withoutResources, entry)
          : 0;
      // Slightly prefer exact match prior to stripping resource words
      const score = Math.max(s1 > 0 ? s1 + (s1 >= 90 ? 2 : 0) : 0, s2);
      return { subject: entry.subject, score };
    })
    .filter((item) => item.score >= 48)
    .sort((a, b) => b.score - a.score);

  const top = scored[0];
  if (!top) return { status: "none" };

  // Clear winner if score >= 88 or noticeably ahead of #2
  const second = scored[1];
  if (!second || top.score >= 90 || top.score - second.score >= 8) {
    return { status: "matched", subject: top.subject, score: top.score };
  }

  // Two close candidates (e.g. "محاسبة متوسطة" -> 1 vs 2, or "قانون" -> مبادئ قانون vs قانون تجاري)
  const tied = scored
    .filter((item) => top.score - item.score < 8)
    .slice(0, 3)
    .map((item) => item.subject);

  if (tied.length >= 2) {
    return { status: "ambiguous", candidates: tied };
  }

  return { status: "matched", subject: top.subject, score: top.score };
}

export function findSubjectById(id: string): AcademicSubject | undefined {
  return ACADEMIC_SUBJECTS.find((subject) => subject.id === id);
}
