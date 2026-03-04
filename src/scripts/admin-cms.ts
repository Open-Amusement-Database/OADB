import CMS from "@sveltia/cms";

void CMS.init().catch((error) => {
  console.error("Failed to initialize Sveltia CMS", error);
});
