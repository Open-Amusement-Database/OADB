interface Turnstile {
  render(node: HTMLElement, options: Record<string, unknown>): string;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let captcha: Promise<Turnstile> | undefined;
export async function challenge() {
  const container = document.getElementById("challenge")!;
  const sitekey = container.dataset.sitekey;
  if (!sitekey) throw new Error("Public account verification has not been configured yet.");
  captcha ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.onload = () =>
      window.turnstile
        ? resolve(window.turnstile)
        : reject(new Error("The account check is unavailable."));
    script.onerror = () => {
      captcha = undefined;
      reject(new Error("Could not load the account check. Try again."));
    };
    document.head.append(script);
  });
  const api = await captcha;
  let id: string | undefined;
  try {
    return await new Promise<string>((resolve, reject) => {
      id = api.render(container, {
        sitekey,
        callback: resolve,
        "error-callback": () => reject(new Error("Account check failed. Try again.")),
        "expired-callback": () => reject(new Error("Account check expired. Try again.")),
        "timeout-callback": () => reject(new Error("Account check timed out. Try again.")),
      });
    });
  } finally {
    if (id !== undefined) api.remove(id);
  }
}
