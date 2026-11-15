import { Readable } from "node:stream";
import { loadEnv, type Plugin } from "vite";
import { identifyPhoto } from "./identify-photo";

// Development equivalent of the Netlify function; credentials never enter client defines.
export function studioPhotoRecognition(): Plugin {
  return {
    name: "oadb:photo-recognition",
    apply: "serve",
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.envDir, "");
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.split("?")[0] !== "/admin/api/identify-photo") return next();
        try {
          const request = new Request(`http://${req.headers.host}${req.url}`, {
            method: req.method,
            headers: req.headers as Record<string, string>,
            ...(req.method !== "GET" &&
              req.method !== "HEAD" && {
                body: Readable.toWeb(req) as ReadableStream<Uint8Array>,
                duplex: "half",
              }),
          });
          const response = await identifyPhoto(request, {
            apiKey: process.env.OPENAI_API_KEY || env.OPENAI_API_KEY,
            model: process.env.OPENAI_PHOTO_MODEL || env.OPENAI_PHOTO_MODEL,
            localDevelopment: ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
              req.socket.remoteAddress ?? "",
            ),
          });
          res.writeHead(response.status, Object.fromEntries(response.headers));
          res.end(await response.text());
        } catch {
          res.writeHead(500, { "content-type": "application/json", "cache-control": "no-store" });
          res.end(
            JSON.stringify({ error: "Recognition is unavailable. Choose the subject manually." }),
          );
        }
      });
    },
  };
}
