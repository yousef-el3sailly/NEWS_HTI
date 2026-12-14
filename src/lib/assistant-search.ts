import { normalizeAssistantText } from "./assistant/arabicNormalizer.ts";
import { searchAssistantWithContext } from "./assistant/chatbotSearch.ts";
import type { AssistantKnowledgeItem } from "./assistant/types.ts";

export { normalizeAssistantText } from "./assistant/arabicNormalizer.ts";
export { searchAssistantWithContext } from "./assistant/chatbotSearch.ts";
export { detectIntent } from "./assistant/intentMatcher.ts";
export { matchAcademicSubject, findSubjectById } from "./assistant/subjectMatcher.ts";

export function searchAssistantKnowledge(question: string): AssistantKnowledgeItem[] {
  return searchAssistantWithContext(question).results;
}
