import { authorizeWithNetlify } from "../lib/github-authorization";

export type Profile = {
  githubId?: number;
  login?: string;
  credit: string;
  reviewSlot?: number;
  reviewUrl?: string;
};

export async function contributorProfile(
  update?:
    | { action: "link"; token: string; password?: string }
    | { action: "unlink" }
    | { action: "credit"; name: string; reviewSlot?: number },
): Promise<Profile> {
  const response = await fetch("/api/profile", {
    method: update ? "POST" : "GET",
    cache: "no-store",
    ...(update && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(update),
    }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result || typeof result.credit !== "string")
    throw new Error(result?.error || "Couldn’t load your contributor profile. Try again.");
  return result;
}

export async function linkGitHub(password?: string) {
  const token = await authorizeWithNetlify("read:user");
  return contributorProfile({ action: "link", token, password });
}

// Both account setup and settings offer review only for the exact text that was checked.
export function nameEditor(input: HTMLInputElement) {
  const panel = document.getElementById("name-review")!;
  const warning = document.getElementById("name-warning")!;
  const link = document.getElementById("name-pr") as HTMLAnchorElement;
  const save = document.getElementById("name-save")!;
  const request = document.getElementById("name-request")!;
  let slot: number | undefined;
  function reset() {
    slot = undefined;
    save.hidden = false;
    panel.hidden = link.hidden = true;
    link.removeAttribute("href");
  }
  input.addEventListener("input", reset);
  document.getElementById("name-edit")!.onclick = () => {
    reset();
    input.focus();
    input.select();
  };
  async function submit(event: SubmitEvent) {
    const name = input.value.trim();
    if (!name) throw new Error("Enter a public name.");
    if (event.submitter === request ? !slot : !panel.hidden) return;
    const button = event.submitter === request ? request : save;
    const label = button.textContent;
    button.textContent = button === request ? "Requesting review…" : "Checking name…";
    const profile = await contributorProfile({
      action: "credit",
      name,
      reviewSlot: event.submitter === request ? slot : undefined,
    }).finally(() => {
      button.textContent = label;
    });
    if (!profile.reviewSlot && !profile.reviewUrl) {
      reset();
      return profile;
    }
    slot = profile.reviewSlot;
    save.hidden = true;
    panel.hidden = false;
    request.hidden = !!profile.reviewUrl;
    warning.textContent = profile.reviewUrl
      ? "Review requested. Your proposed name will only take effect if a reviewer approves it."
      : "Our system detected a potentially offensive name. Choose another name or ask a person to review it. Requesting review will make the proposed name public in a GitHub pull request.";
    if (profile.reviewUrl) {
      link.href = profile.reviewUrl;
      link.hidden = false;
    }
    panel.scrollIntoView({ block: "nearest" });
  }
  return { submit, reset };
}
