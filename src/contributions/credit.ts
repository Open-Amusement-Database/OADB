import type { User } from "@netlify/identity";

// A contributor explicitly chooses their public credit. Never derive it from a login or email.
export function publicCredit(user: User | null) {
  const name = user?.userMetadata?.oadb_credit;
  return typeof name === "string" && name.trim().length <= 240 ? name.trim() : "";
}
