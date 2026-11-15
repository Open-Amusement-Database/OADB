import { identifyPhoto } from "../../src/studio/server/identify-photo";

export default (request: Request) =>
  identifyPhoto(request, {
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_PHOTO_MODEL,
  });

export const config = { path: "/admin/api/identify-photo" };
