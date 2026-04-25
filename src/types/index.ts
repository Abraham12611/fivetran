// ============================================================
// Database row types (mirrors Supabase tables)
// ============================================================

export type AlertSeverity = "critical" | "high" | "medium" | "low";
export type AlertStatus = "new" | "reviewed" | "escalated" | "dismissed";
export type RecordingStatus = "processing" | "completed" | "failed";
export type RecordingSource = "live" | "upload";
export type RuleStatus = "active" | "inactive";

export interface Recording {
  id: string;
  name: string;
  user_id: string;
  duration: number;
  file_url: string | null;
  status: RecordingStatus;
  source: RecordingSource;
  speaker_count: number;
  segment_count: number;
  compliance_score: number | null;
  language_code: string | null;
  created_at: string;
  updated_at: string;
}

export interface TranscriptSegment {
  id: string;
  recording_id: string;
  speaker_id: string;
  text: string;
  start_time: number;
  end_time: number;
  confidence: number | null;
  is_partial: boolean;
  word_timestamps: WordTimestamp[] | null;
  created_at: string;
}

export interface WordTimestamp {
  text: string;
  start: number;
  end: number;
  type: string;
  speaker_id?: string;
}

export interface Alert {
  id: string;
  recording_id: string;
  rule_id: string;
  severity: AlertSeverity;
  status: AlertStatus;
  matched_keyword: string;
  context: string;
  speaker_id: string | null;
  start_time: number | null;
  end_time: number | null;
  risk_score: number;
  notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  // Joined fields
  rule?: ComplianceRule;
  recording?: Recording;
}

export interface ComplianceRule {
  id: string;
  code: string;
  name: string;
  description: string;
  category: string;
  severity: AlertSeverity;
  risk_score: number;
  jurisdiction: string;
  status: RuleStatus;
  version: string;
  regulation_name: string | null;
  regulation_code: string | null;
  regulation_url: string | null;
  keywords: string[];
  regex_patterns: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface DetectedEntity {
  id: string;
  recording_id: string;
  segment_id: string | null;
  entity_type: string;
  category: string;
  value: string;
  redacted: boolean;
  start_time: number | null;
  end_time: number | null;
  created_at: string;
}

// ============================================================
// Compliance engine types
// ============================================================

export interface Violation {
  rule_id: string;
  rule_code: string;
  rule_name: string;
  severity: AlertSeverity;
  risk_score: number;
  matched_keyword: string;
  context: string;
  speaker_id?: string;
  start_time?: number;
  end_time?: number;
}

export interface ComplianceResult {
  violations: Violation[];
  entities: Omit<DetectedEntity, "id" | "recording_id" | "segment_id" | "created_at">[];
}

// ============================================================
// Dashboard types
// ============================================================

export interface DashboardStats {
  total_recordings: number;
  total_recordings_delta: number;
  compliance_rate: number;
  compliance_rate_delta: number;
  issues_detected: number;
  issues_delta: number;
  avg_duration: number;
}

export interface AlertSummary {
  critical: number;
  high: number;
  medium: number;
  low: number;
}

// ============================================================
// Live recording types
// ============================================================

export interface LiveSegment {
  text: string;
  speaker_id?: string;
  start_time?: number;
  end_time?: number;
  is_partial: boolean;
  violations?: Violation[];
}
