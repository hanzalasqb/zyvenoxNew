export function canClientAccessBrief(briefClientUserId: number | null | undefined, clientUserId: number) {
  return briefClientUserId === clientUserId;
}

export function canClientMarkBriefRead(briefClientUserId: number | null | undefined, clientUserId: number) {
  return canClientAccessBrief(briefClientUserId, clientUserId);
}

export function canClientAttachToBrief(briefClientUserId: number | null | undefined, clientUserId: number) {
  return canClientAccessBrief(briefClientUserId, clientUserId);
}
