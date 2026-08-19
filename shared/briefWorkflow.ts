export const BRIEF_STATUSES = ["Under Review", "Architectural Review", "In Development", "Completed"] as const;
export type BriefStatus = (typeof BRIEF_STATUSES)[number];

export function briefStageProgress(status: string) {
  const index = BRIEF_STATUSES.indexOf(status as BriefStatus);
  if (index < 0) return 0;
  return Math.round((index / (BRIEF_STATUSES.length - 1)) * 100);
}

export function isBriefActivityUnread(event: { kind?: string; clientReadAt?: Date | string | null; adminReadAt?: Date | string | null }, viewer: "client" | "admin") {
  if (event.kind === "submitted") return false;
  return viewer === "client" ? !event.clientReadAt : !event.adminReadAt;
}
