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

// Emitted by our local Sveltia CMS fork when a save from a user without write access is turned
// into a pull request via their fork (open authoring).
window.addEventListener("sveltia-cms:open-authoring-pull-request", (event) => {
  const { url, number } = (event as CustomEvent<{ url: string; number: number }>).detail;
  const notification = document.createElement("div");

  notification.setAttribute("role", "status");
  notification.style.cssText =
    "position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:10000;" +
    "background:#1f2937;color:#f9fafb;padding:12px 20px;border-radius:8px;font:14px system-ui;" +
    "box-shadow:0 4px 12px rgba(0,0,0,.35);display:flex;gap:8px;align-items:center;";
  notification.innerHTML =
    `Your change was submitted as pull request ` +
    `<a href="${url}" target="_blank" rel="noopener" style="color:#93c5fd;font-weight:600;">#${number}</a>` +
    ` and will appear on the site once it has been reviewed and merged.`;

  document.body.append(notification);
  window.setTimeout(() => notification.remove(), 15000);
});

void CMS.init().catch((error) => {
  console.error("Failed to initialize Sveltia CMS", error);
});
