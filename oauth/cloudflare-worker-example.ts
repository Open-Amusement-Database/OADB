// Minimal placeholder worker showing where GitHub OAuth can be implemented.
// Replace CLIENT_ID/CLIENT_SECRET handling with secure environment bindings.

export interface Env {
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  OAUTH_REDIRECT_URI: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/oauth/start") {
      const state = crypto.randomUUID();
      const redirectUrl = new URL("https://github.com/login/oauth/authorize");
      redirectUrl.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
      redirectUrl.searchParams.set("redirect_uri", env.OAUTH_REDIRECT_URI);
      redirectUrl.searchParams.set("scope", "repo");
      redirectUrl.searchParams.set("state", state);
      return Response.redirect(redirectUrl.toString(), 302);
    }

    if (url.pathname === "/oauth/callback") {
      return new Response(
        JSON.stringify({
          message: "Implement GitHub code exchange here for Decap/Sveltia token response.",
        }),
        { headers: { "content-type": "application/json; charset=utf-8" } },
      );
    }

    return new Response("Not found", { status: 404 });
  },
};
