import { describe, expect, it, vi } from "vitest";
import type { StudioState } from "./app";
import { GitHubBackend } from "./backends/github";
import { MemoryBackend } from "./backends/memory";
import { currentContributor } from "./contributors";

describe("current contributor", () => {
  const user = { id: 123, login: "photographer", html_url: "https://github.com/photographer" };
  const state = (): StudioState => ({
    backend: new GitHubBackend(),
    revision: "head",
    entries: [],
    files: [],
  });

  it("prefills new profiles with the username and profile URL, without writing", async () => {
    const current = state();
    vi.spyOn(current.backend as GitHubBackend, "currentUser").mockResolvedValue(user);
    const commit = vi.spyOn(current.backend, "commit");
    expect(await currentContributor(current)).toEqual({
      entry: undefined,
      profile: { id: "github-123", name: "photographer", url: user.html_url },
    });
    expect(commit).not.toHaveBeenCalled();
  });

  it("preserves custom details and finds the same profile after a GitHub rename", async () => {
    const current = state();
    vi.spyOn(current.backend as GitHubBackend, "currentUser").mockResolvedValue({
      ...user,
      login: "renamed",
      html_url: "https://github.com/renamed",
    });
    const profile = { id: "github-123", name: "My photo credit", url: "https://photos.example" };
    current.entries.push({
      collection: "contributors",
      path: "src/content/contributors/github-123.json",
      data: profile,
    });
    expect((await currentContributor(current))?.profile).toEqual(profile);
  });

  it("does not require an account for local editing", async () => {
    expect(await currentContributor({ ...state(), backend: new MemoryBackend() })).toBeUndefined();
  });
});
