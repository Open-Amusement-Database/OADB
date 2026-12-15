const AUTH = "https://api.netlify.com/auth";

export async function authorizeWithNetlify(scope: "read:user" | "repo,user"): Promise<string> {
  const params = new URLSearchParams({
    provider: "github",
    site_id: location.hostname === "localhost" ? "cms.netlify.com" : location.hostname,
    scope,
  });
  const authUrl = `${AUTH}?${params}`;
  const popup = window.open(authUrl, "oadb-github-auth", "popup,width=600,height=800");
  if (!popup) throw new Error("Allow popups to connect GitHub.");
  return new Promise((resolve, reject) => {
    const timer = window.setInterval(() => {
      if (popup.closed) finish(new DOMException("Authentication cancelled.", "AbortError"));
    }, 750);
    const finish = (error?: Error, token?: string) => {
      window.clearInterval(timer);
      window.removeEventListener("message", receive);
      popup.close();
      if (error) reject(error);
      else resolve(token!);
    };
    const receive = (event: MessageEvent) => {
      if (
        event.source !== popup ||
        event.origin !== new URL(AUTH).origin ||
        typeof event.data !== "string"
      )
        return;
      if (event.data === "authorizing:github") {
        popup.postMessage(event.data, event.origin);
        return;
      }
      const match = event.data.match(/^authorization:github:(success|error):(.+)$/);
      if (!match) return;
      try {
        const result = JSON.parse(match[2]) as { token?: string; error?: string };
        if (match[1] === "success" && result.token) finish(undefined, result.token);
        else finish(new Error(result.error ?? "GitHub authentication failed."));
      } catch {
        finish(new Error("GitHub authentication returned malformed data."));
      }
    };
    window.addEventListener("message", receive);
  });
}
