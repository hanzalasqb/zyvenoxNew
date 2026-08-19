export type ClientAccountStatus = "pending" | "active" | "suspended";

export function canAccessClientPortal(status: string | null | undefined) {
  return status === "active";
}

export function getClientAccessMessage(status: string | null | undefined) {
  if (status === "pending") return "Your account is awaiting administrator approval. We will email you when portal access is enabled.";
  if (status === "suspended") return "This client account is suspended. Access to the portal is restricted.";
  return "Invalid client account status.";
}
