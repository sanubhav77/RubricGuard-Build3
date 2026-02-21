
export interface Course {
    id: string;
    name: string;
}

export interface Assignment {
  id: string;
  course: string;
  title: string;
  rubric_version: string;
}

export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  content: string;
  grading_order: number;
}

export interface RubricCriterion {
  id: string;
  assignment_id: string;
  name: string;
  description: string;
  max_points: number;
  weight?: number; // Make weight optional as it's not in new data
}

export enum ValidationStatus {
  NotValidated = 'NotValidated',
  Validating = 'Validating',
  Supported = 'Supported',
  PartiallySupported = 'Partially Supported',
  NotSupported = 'Not Supported',
  Error = 'Error',
}

export interface AIFeedback {
  reasoning: string;
  referencedExcerpt: string;
  suggestedRefinement: string;
}

export interface CriterionEvaluation {
  id: string; // submission_id + criterion_id
  submission_id: string;
  criterion_id: string;
  score: number | null;
  explanation: string;
  highlighted_text: string | null;
  validation_status: ValidationStatus;
  ai_feedback: AIFeedback | null;
  override_flag: boolean;
}

export enum Screen {
  AssignmentSelection,
  GradingWorkspace,
  SessionAnalytics,
}

export enum Sentiment {
  Strength = 'Strength',
  GrowthArea = 'Growth Area',
}

export interface CommentBankItem {
  id: string;
  text: string;
  criterion_id: string | null;
  sentiment: Sentiment;
  usage_count: number;
}
