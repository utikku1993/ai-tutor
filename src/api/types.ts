/**
 * TypeScript wire contracts mirroring backend/app/api/dtos.py.
 *
 * Field names MUST stay in sync with the Pydantic DTOs. Keep these as plain
 * interfaces / type aliases so they are erasable (verbatimModuleSyntax).
 */

// --------------------------------------------------------------------------- //
// Literal unions
// --------------------------------------------------------------------------- //
export type Difficulty = "easy" | "medium" | "hard" | "extra_hard";
export type QuestionType =
  | "single_choice"
  | "multi_choice"
  | "ordering"
  | "short_text";
export type Scope = "concept" | "course_exam" | "specialization_exam";

// --------------------------------------------------------------------------- //
// Catalog (Specialization -> Course -> Concept)
// --------------------------------------------------------------------------- //
/** Attribution for an openly licensed thumbnail photo (CC BY / BY-SA must be shown). */
export interface ThumbnailCredit {
  title: string;
  creator: string;
  creator_url: string;
  license: string;
  license_url: string;
  source_url: string;
}

export interface CourseSummary {
  id: string;
  specialization_id: string;
  title: string;
  description: string;
  thumbnail_url: string;
  thumbnail_credit?: ThumbnailCredit | null;
  concept_count: number;
  completed_count: number;
  progress_pct: number;
  /** Effective kind: the course's own, else its specialization's. */
  kind: CourseKind;
}

/**
 * `assessed` specializations carry quizzes and exams; `knowledge` ones are
 * slideshow-only (a concept is done once its deck is read to the end).
 */
export type SpecializationKind = 'assessed' | 'knowledge';

/**
 * A course's effective kind. It inherits its specialization's kind unless its
 * course.json sets its own, so an assessed specialization can hold a
 * knowledge (slideshow-only) course.
 */
export type CourseKind = SpecializationKind;

export interface SpecializationSummary {
  id: string;
  title: string;
  description: string;
  category: string;
  kind: SpecializationKind;
  thumbnail_url: string;
  thumbnail_credit?: ThumbnailCredit | null;
  course_count: number;
  completed_course_count: number;
  concept_count: number;
  completed_concept_count: number;
  progress_pct: number;
}

export interface SpecializationDetail {
  id: string;
  title: string;
  description: string;
  kind: SpecializationKind;
  thumbnail_url: string;
  thumbnail_credit?: ThumbnailCredit | null;
  progress_pct: number;
  courses: CourseSummary[];
}

export interface ConceptSummary {
  id: string;
  course_id: string;
  title: string;
  order_idx: number;
  summary: string;
  slide_count: number;
  question_count: number;
  is_done: boolean;
  questions_answered: number;
  slideshow_viewed: boolean;
  /** Distinct slides viewed (granular progress). */
  slides_viewed?: number;
  /** 0–100: share of slides viewed (knowledge) or slides + answers (assessed). */
  progress_pct?: number;
}

export interface CourseDetail {
  id: string;
  specialization_id: string;
  kind: CourseKind;
  title: string;
  description: string;
  thumbnail_url: string;
  thumbnail_credit?: ThumbnailCredit | null;
  progress_pct: number;
  concepts: ConceptSummary[];
}

export interface SpecializationSearchDoc {
  specialization_id: string;
  title: string;
  category: string;
  course_titles: string[];
  concept_titles: string[];
}

// --------------------------------------------------------------------------- //
// Slides
// --------------------------------------------------------------------------- //
export interface SlideMedia {
  kind: "image_svg" | "table" | "code";
  content: string;
  caption?: string | null;
  language?: string | null;
}

export interface SlideDTO {
  id: string;
  idx: number;
  type: "title" | "section" | "content" | "example" | "summary";
  title: string;
  subtitle?: string | null;
  body_md?: string | null;
  bullets: string[];
  notes?: string | null;
  media: SlideMedia[];
  completed: boolean;
  dwell_seconds: number;
}

export interface SlideshowDTO {
  concept_id: string;
  course_id: string | null;
  theme: string;
  slides: SlideDTO[];
  viewed: boolean;
  course_kind: CourseKind;
}

export interface SlideProgressIn {
  dwell_seconds: number;
}

export interface SlideProgressOut {
  slide_id: string;
  dwell_seconds: number;
  completed: boolean;
}

export interface SlideshowViewedOut {
  concept_id: string;
  viewed: boolean;
  is_done: boolean;
}

// --------------------------------------------------------------------------- //
// Quiz / exam
// --------------------------------------------------------------------------- //
export interface ServedQuestion {
  id: string;
  difficulty: Difficulty;
  type: QuestionType;
  points: number;
  prompt_md: string;
  options: string[];
  tags: string[];
}

export interface QuizStartOut {
  attempt_id: number;
  scope: Scope;
  concept_id?: string | null;
  course_id: string;
  specialization_id: string;
  questions: ServedQuestion[];
  total_points: number;
}

export interface AnswerIn {
  question_id: string;
  // Shape depends on the question type (string | string[] | object | ...).
  response: unknown;
  time_spent_seconds?: number;
}

export interface AnswerOut {
  question_id: string;
  is_correct: boolean;
  partial_credit: number;
  points_earned: number;
  correct_answer: unknown;
  explanation_md: string;
}

export interface QuizSubmitOut {
  attempt_id: number;
  total_points: number;
  earned_points: number;
  score_pct: number;
  duration_seconds: number;
  answered: number;
  correct: number;
  concept_is_done: boolean;
  passed?: boolean | null;
  pass_pct?: number | null;
}

export interface ExamEligibility {
  scope: Scope;
  course_id?: string | null;
  specialization_id?: string | null;
  done_concepts: string[];
  eligible: boolean;
  available_questions: number;
  reason?: string | null;
}

// --------------------------------------------------------------------------- //
// Sync
// --------------------------------------------------------------------------- //
export interface SyncResult {
  specializations_added: number;
  specializations_updated: number;
  courses_added: number;
  courses_updated: number;
  concepts_added: number;
  concepts_updated: number;
  questions_imported: number;
  slides_imported: number;
  errors: string[];
}

export interface ResetStatsResult {
  slide_progress_deleted: number;
  concept_progress_deleted: number;
  quiz_attempts_deleted: number;
  answers_deleted: number;
  question_serves_deleted: number;
  learning_profile_deleted: number;
  profile_runs_deleted: number;
}

// --------------------------------------------------------------------------- //
// Dashboard
// --------------------------------------------------------------------------- //
export interface DifficultyStat {
  difficulty: Difficulty;
  answered: number;
  correct: number;
  accuracy: number;
  avg_points_pct: number;
}

export interface CourseRollup {
  course_id: string;
  specialization_id: string;
  title: string;
  concepts_total: number;
  concepts_done: number;
  accuracy: number;
  time_learning_seconds: number;
  time_quizzing_seconds: number;
}

export interface SpecializationRollup {
  specialization_id: string;
  title: string;
  category: string;
  courses_total: number;
  courses_done: number;
  concepts_total: number;
  concepts_done: number;
  accuracy: number;
}

export interface Interest {
  tag: string;
  affinity: number;
}

export interface DashboardMacro {
  capability_score: number;
  time_learning_seconds: number;
  time_quizzing_seconds: number;
  overall_accuracy: number;
  interests: Interest[];
  specializations: SpecializationRollup[];
  courses: CourseRollup[];
  by_difficulty: DifficultyStat[];
}

export interface ConceptDrill {
  concept_id: string;
  title: string;
  by_difficulty: DifficultyStat[];
  questions_answered: number;
  serve_coverage_pct: number;
  attempts: number;
}

export interface CourseDrill {
  course_id: string;
  specialization_id: string;
  title: string;
  concepts: ConceptDrill[];
  by_difficulty: DifficultyStat[];
}

// --------------------------------------------------------------------------- //
// Profile / notes / jobs
// --------------------------------------------------------------------------- //
export interface MetricScore {
  metric_key: string;
  label: string;
  score: number;
  rationale: string;
  scored_at?: string | null;
}

export interface ProfileOut {
  capability_score: number;
  summary_md: string;
  metrics: MetricScore[];
  scored_at?: string | null;
}

export type JobKind = "profile" | "notes";
export type JobStatus = "queued" | "running" | "done" | "error";

export interface JobOut {
  id: number;
  kind: JobKind;
  status: JobStatus;
  error: string;
  result_id?: number | null;
}

export interface NotesScopeIn {
  course_id?: string | null;
  specialization_id?: string | null;
}

export interface NotesOut {
  id: number;
  scope: Record<string, unknown>;
  content_md: string;
  created_at: string;
}

// --------------------------------------------------------------------------- //
// Focused time (time-based dashboard + learning profile)
// --------------------------------------------------------------------------- //
export interface DayTime {
  day: string;
  seconds: number;
}

export interface HabitStats {
  active_days_30d: number;
  current_streak_days: number;
  longest_streak_days: number;
  avg_seconds_per_active_day_30d: number;
  by_hour: number[];
  by_weekday: number[];
  slides_per_hour: number;
  specializations_touched: number;
  top_specialization_share: number;
  decks_started: number;
  decks_finished: number;
}

export interface CategoryTime {
  category: string;
  seconds: number;
  share: number;
  seconds_30d: number;
  share_30d: number;
  specializations_touched: number;
}

export type InterestTrend = "rising" | "steady" | "fading" | "new" | "dormant";

export interface SpecializationTime {
  specialization_id: string;
  title: string;
  category: string;
  kind: "assessed" | "knowledge";
  seconds: number;
  seconds_7d: number;
  seconds_30d: number;
  share: number;
  slides_viewed: number;
  slides_total: number;
  concepts_total: number;
  concepts_started: number;
  concepts_done: number;
  last_active: string | null;
  trend: InterestTrend | null;
}

export interface ConceptTime {
  concept_id: string;
  title: string;
  course_id: string;
  specialization_id: string;
  specialization_title: string;
  seconds: number;
  slides_viewed: number;
  slide_count: number;
  is_done: boolean;
  last_active: string | null;
}

export interface ActivityOverview {
  generated_at: string;
  tracking_since: string | null;
  today_seconds: number;
  last_7d_seconds: number;
  last_30d_seconds: number;
  all_time_seconds: number;
  by_activity: Record<string, number>;
  daily: DayTime[];
  habits: HabitStats;
  categories: CategoryTime[];
  specializations: SpecializationTime[];
  recent: ConceptTime[];
}
