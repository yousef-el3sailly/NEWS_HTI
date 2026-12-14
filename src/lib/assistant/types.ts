export type ResourceType =
  "summary" | "exams" | "midterm" | "final" | "lectures" | "references" | "all";

export type IntentType =
  | "subject_search"
  | "resource_summary"
  | "resource_exams"
  | "resource_midterm"
  | "resource_final"
  | "resource_lectures"
  | "resource_references"
  | "resource_all"
  | "academic_info"
  | "procedure_guide"
  | "unknown";

export type AcademicSubject = {
  id: string;
  name: string;
  category: "core" | "specialized";
  aliases: string[];
  keywords: string[];
  driveUrl: string;
  availableResourceTypes: ResourceType[];
  linkStatus?: "verified" | "needs_verification";
  linkNote?: string;
};

export type AssistantCategory =
  | "news-group"
  | "batch-group"
  | "specialization-group"
  | "study-resource"
  | "platform"
  | "tool"
  | "academic-subject"
  | "student-service"
  | "training-resource"
  | "regulation";

export type AssistantKnowledgeItem = {
  id: string;
  category: AssistantCategory;
  title: string;
  description: string;
  url?: string;
  actionLabel?: string;
  aliases: string[];
  badge?: string;
  note?: string;
};

export type QuickSuggestion = {
  label: string;
  query: string;
};

export type ConversationContext = {
  lastSubjectId?: string;
  lastSubjectName?: string;
  lastResourceType?: ResourceType;
  lastTopic?: string;
  pendingResourceType?: ResourceType;
  pendingClarificationSubjectIds?: string[];
};

export type AssistantSearchResponse = {
  intent: IntentType;
  text: string;
  results: AssistantKnowledgeItem[];
  context: ConversationContext;
  suggestions: QuickSuggestion[];
  matchedSubject?: AcademicSubject;
};
