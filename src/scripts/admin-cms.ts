import CMS from "@sveltia/cms";
import { createElement } from "react";
import InlineImageCreator, {
  clearPendingImageIds,
  getPendingImageIds,
} from "../components/admin/InlineImageCreator";
import { createRoot } from "react-dom/client";

const inlineImageCreatorRoot = document.createElement("div");
inlineImageCreatorRoot.id = "oadb-inline-image-creator";
document.body.append(inlineImageCreatorRoot);
createRoot(inlineImageCreatorRoot).render(createElement(InlineImageCreator));

CMS.registerEventListener({
  name: "preSave",
  handler: ({ entry }) => {
    const pendingImageIds = getPendingImageIds(entry.get("collection"), entry.get("slug"));
    if (pendingImageIds.length === 0) return;

    const currentImageIds = entry.getIn(["data", "imageIds"]);
    const imageIds = Array.isArray(currentImageIds)
      ? currentImageIds
      : (currentImageIds?.toJS?.() ?? []);

    return entry.setIn(["data", "imageIds"], [...new Set([...imageIds, ...pendingImageIds])]);
  },
});

CMS.registerEventListener({
  name: "postSave",
  handler: () => clearPendingImageIds(),
});

interface OpenAuthoringPullRequest {
  number: number;
  title: string;
  url: string;
  headRef: string;
  updatedAt: string;
}

// Emitted by our local Sveltia CMS fork when a save from a user without write access is turned
// into a pull request via their fork (open authoring).
window.addEventListener("sveltia-cms:open-authoring-pull-request", (event) => {
  const { url, number, created } = (
    event as CustomEvent<{ url: string; number: number; created: boolean }>
  ).detail;
  const notification = document.createElement("div");
  const link = document.createElement("a");

  link.href = url;
  link.target = "_blank";
  link.rel = "noopener";
  link.style.cssText = "color:#93c5fd;font-weight:600;";
  link.textContent = `#${number}`;

  notification.setAttribute("role", "status");
  notification.style.cssText =
    "position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:10000;" +
    "background:#1f2937;color:#f9fafb;padding:12px 20px;border-radius:8px;font:14px system-ui;" +
    "box-shadow:0 4px 12px rgba(0,0,0,.35);display:flex;gap:6px;align-items:center;";
  notification.append(
    created ? "Your change was submitted as pull request " : "Your change was added to pull request ",
    link,
    " and will appear on the site once it has been reviewed and merged.",
  );

  document.body.append(notification);
  window.setTimeout(() => notification.remove(), 15000);
});

// Emitted by our local Sveltia CMS fork before an open authoring commit when the user already has
// open pull requests: let them add the change to one of them or create a new pull request.
window.addEventListener("sveltia-cms:open-authoring-select-pull-request", (event) => {
  const { pullRequests, respond } = (
    event as CustomEvent<{
      pullRequests: OpenAuthoringPullRequest[];
      respond: (pullRequest?: OpenAuthoringPullRequest) => void;
    }>
  ).detail;

  event.preventDefault();

  const overlay = document.createElement("div");
  overlay.style.cssText =
    "position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.5);display:flex;" +
    "align-items:center;justify-content:center;font:14px system-ui;";

  const dialog = document.createElement("div");
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.style.cssText =
    "background:#1f2937;color:#f9fafb;border-radius:12px;padding:24px;max-width:480px;" +
    "width:calc(100% - 32px);max-height:80vh;overflow:auto;box-shadow:0 8px 32px rgba(0,0,0,.5);";

  const heading = document.createElement("h2");
  heading.textContent = "Add to an existing pull request?";
  heading.style.cssText = "margin:0 0 8px;font-size:17px;";

  const intro = document.createElement("p");
  intro.textContent =
    "You have open pull requests. Add this change to one of them, or submit it as a new pull request.";
  intro.style.cssText = "margin:0 0 16px;color:#d1d5db;";

  const finish = (pullRequest?: OpenAuthoringPullRequest) => {
    overlay.remove();
    respond(pullRequest);
  };

  const list = document.createElement("div");
  list.style.cssText = "display:flex;flex-direction:column;gap:8px;margin-bottom:16px;";

  for (const pullRequest of pullRequests) {
    const option = document.createElement("button");
    option.type = "button";
    option.style.cssText =
      "text-align:left;background:#374151;color:#f9fafb;border:1px solid #4b5563;" +
      "border-radius:8px;padding:10px 12px;cursor:pointer;font:inherit;";
    option.textContent = `#${pullRequest.number} — ${pullRequest.title}`;
    option.addEventListener("click", () => finish(pullRequest));
    list.append(option);
  }

  const newPullRequestButton = document.createElement("button");
  newPullRequestButton.type = "button";
  newPullRequestButton.style.cssText =
    "width:100%;background:#2563eb;color:#fff;border:none;border-radius:8px;padding:10px 12px;" +
    "cursor:pointer;font:inherit;font-weight:600;";
  newPullRequestButton.textContent = "Create a new pull request";
  newPullRequestButton.addEventListener("click", () => finish());

  dialog.append(heading, intro, list, newPullRequestButton);
  overlay.append(dialog);
  document.body.append(overlay);
  newPullRequestButton.focus();
});

void CMS.init().catch((error) => {
  console.error("Failed to initialize Sveltia CMS", error);
});
