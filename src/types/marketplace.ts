export type AccountRole = "parent" | "tutor";
// Admin privilege is a trusted server-managed app_metadata claim, not a profile role.
export type LessonFormat = "online" | "in_person" | "both";
export type RecordStatus = "draft" | "pending" | "published" | "paused" | "closed" | "rejected";

export interface PublicTutorProfile {
  id: string;
  displayName: string;
  headline: string;
  bio: string;
  subjectIds: string[];
  levels: string[];
  serviceAreas: string[];
  lessonFormat: LessonFormat;
  hourlyRateNpr: number;
  experienceYears: number;
  status: "published" | "paused";
}

export interface TuitionRequestInput {
  subjectId: string;
  level: string;
  preferredArea: string;
  lessonFormat: LessonFormat;
  budgetMaxNpr?: number;
  learningGoals?: string;
}

export interface TuitionRequestRecord extends TuitionRequestInput {
  id: string;
  parentProfileId: string;
  status: RecordStatus;
  createdAt: string;
}

export interface TutorApplication {
  id: string;
  requestId: string;
  tutorProfileId: string;
  proposedHourlyRateNpr: number;
  message: string;
  status: "submitted" | "shortlisted" | "accepted" | "declined" | "withdrawn";
  createdAt: string;
}

// These are application contracts only. They do not grant permissions;
// authorization must be enforced by the server and database RLS policies.
