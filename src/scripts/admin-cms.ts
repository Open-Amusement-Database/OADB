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

void CMS.init().catch((error) => {
  console.error("Failed to initialize Sveltia CMS", error);
});
