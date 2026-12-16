import { createClient } from "@/lib/supabase/server";

export type TutorCardData = {
  id: string;
  name: string;
  initials: string;
  focus: string;
  subjects: string[];
  levels: string[];
  area: string;
  format: string;
  rate: number | null;
  experience: number;
  bio: string;
  live: boolean;
};

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "TS";
}

export async function getApprovedTutors(): Promise<{ configured: boolean; tutors: TutorCardData[] }> {
  const supabase = await createClient();
  if (!supabase) return { configured: false, tutors: [] };

  const { data, error } = await supabase
    .from("tutor_profiles")
    .select("id, public_name, headline, bio, experience_years, service_areas, lesson_format, hourly_rate_npr, tutor_subjects(level, subjects(name))")
    .eq("moderation_status", "approved")
    .order("created_at", { ascending: false })
    .limit(60);

  if (error || !data) return { configured: true, tutors: [] };

  const tutors = data.map((row) => {
    const links = (row.tutor_subjects ?? []) as unknown as Array<{ level: string; subjects: { name: string } | Array<{ name: string }> | null }>;
    const subjects = [...new Set(links.flatMap((link) => Array.isArray(link.subjects) ? link.subjects.map((subject) => subject.name) : link.subjects ? [link.subjects.name] : []))];
    const levels = [...new Set(links.map((link) => link.level))];
    const name = row.public_name || "Tutor";
    const areas = row.service_areas ?? [];
    return {
      id: row.id,
      name,
      initials: initials(name),
      focus: row.headline || subjects.slice(0, 2).join(" & ") || "Tutor",
      subjects,
      levels,
      area: areas[0] || "Flexible location",
      format: row.lesson_format === "in_person" ? "In person" : row.lesson_format === "online" ? "Online" : "Both",
      rate: row.hourly_rate_npr,
      experience: row.experience_years,
      bio: row.bio || "Tutor profile approved by TutorSathi.",
      live: true,
    } satisfies TutorCardData;
  });

  return { configured: true, tutors };
}

export async function getCurrentProfile() {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, display_name")
    .eq("id", String(userId))
    .maybeSingle();
  return profile;
}
