import { contributorsSchema } from "../content/schemas";
import type { StudioState } from "./app";
import { GitHubBackend } from "./backends/github";

export async function currentContributor(state: StudioState) {
  if (!(state.backend instanceof GitHubBackend)) return undefined;
  const user = await state.backend.currentUser();
  if (!Number.isSafeInteger(user.id) || user.id <= 0)
    throw new Error("GitHub did not return a valid account ID. Reconnect Studio.");
  // Account IDs survive GitHub username changes; custom credit details stay in the repository.
  const id = `github-${user.id}`;
  const entry = state.entries.find(
    (entry) => entry.collection === "contributors" && entry.data.id === id,
  );
  const profile = contributorsSchema.parse(
    entry?.data ?? { id, name: user.login, url: user.html_url },
  );
  return { entry, profile };
}

export async function openContributorProfile(state: StudioState, onSaved: () => Promise<void>) {
  const current = await currentContributor(state);
  if (!current) throw new Error("Connect with GitHub to edit your contributor profile.");
  const { openEditor } = await import("./editor");
  openEditor(state, "contributors", current.entry, onSaved, current.profile);
}
