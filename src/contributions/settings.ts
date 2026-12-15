import { getUser, onAuthChange, updateUser, type User } from "@netlify/identity";
import { contributorProfile, linkGitHub, nameEditor, type Profile } from "./profile-client";

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const input = (id: string) => el<HTMLInputElement>(id);
const fields = el("profile-fields");
const notice = el("profile-status");
const error = el("profile-error");
const name = input("display-name");
const editor = nameEditor(name);
const email = input("profile-email");
const password = input("current-password");
const query = new URLSearchParams(location.search);
const draft = query.get("draft");
let owner: string | undefined;
let linked = false;

function renderProfile(profile: Profile) {
  editor.reset();
  name.value = profile.credit;
  linked = !!profile.githubId;
  el("github-account").textContent = linked
    ? "Linked to " + (profile.login ? "@" + profile.login : "GitHub account #" + profile.githubId)
    : "Link your GitHub account to see pull requests you open directly on GitHub.";
  el("link-form").hidden = linked;
  el("linked").hidden = !linked;
}

function renderEmail(user: User) {
  email.value = user.email ?? "";
  if (user.pendingEmail)
    el("email-help").textContent = "Waiting for confirmation at " + user.pendingEmail + ".";
}

function signedOut() {
  editor.reset();
  fields.hidden = true;
  owner = undefined;
  fields.querySelectorAll("input").forEach((field) => {
    field.value = "";
  });
  el("github-account").textContent = el("email-help").textContent = "";
  notice.textContent = error.textContent = "";
  el("profile-login").hidden = false;
}

async function act(change: () => Promise<string>) {
  if (fields.inert) return;
  fields.inert = true;
  notice.textContent = error.textContent = "";
  try {
    notice.textContent = await change();
  } catch (reason) {
    error.textContent = reason instanceof Error ? reason.message : "Couldn’t save your changes.";
  } finally {
    password.value = input("new-password").value = "";
    fields.inert = false;
    if (!owner) signedOut();
    else if (error.textContent || notice.textContent)
      (error.textContent ? error : notice).scrollIntoView({ block: "nearest" });
  }
}
function form(id: string, change: (event: SubmitEvent) => Promise<string>) {
  el<HTMLFormElement>(id).onsubmit = (event) => {
    event.preventDefault();
    void act(() => change(event));
  };
}

async function init() {
  const user = await getUser();
  if (!user) return signedOut();
  owner = user.id;
  const profile = await contributorProfile();
  if (owner !== user.id) return;
  renderProfile(profile);
  renderEmail(user);
  password.disabled = el("current-password-label").hidden = user.provider === "github";
  el("password-form").hidden = user.provider !== "github";
  const back = el<HTMLAnchorElement>("settings-return");
  if (draft) {
    back.href = "/contribute?review=" + encodeURIComponent(draft);
    back.textContent = "Return to your contribution →";
  }
  notice.textContent = "";
  fields.hidden = false;
  if (query.has("link") && !linked) {
    if (query.has("match"))
      notice.textContent =
        "You already have an OADB account with this email. Enter its password to link GitHub.";
    fields.prepend(el("github-section"));
    if (!password.disabled) password.focus();
  }
  if (query.has("password") && user.provider === "github") {
    fields.prepend(el("password-form"));
    input("new-password").focus();
  }
  form("name-form", async (event) => {
    const result = await editor.submit(event);
    if (!result) return "";
    renderProfile(result);
    return "Display name saved. The public site will update after deployment.";
  });
  form("email-form", async () => {
    const address = email.value.trim();
    const updated = await updateUser({ email: address });
    renderEmail(updated);
    return updated.email === address
      ? "Email address updated."
      : "Check your inbox at " + address + " to confirm your new email.";
  });
  form("password-form", async () => {
    await updateUser({ password: input("new-password").value });
    return "Password saved. You can now sign in with your email and password.";
  });
  form("link-form", async () => {
    const previous = name.value;
    const result = await linkGitHub(password.disabled ? undefined : password.value);
    renderProfile(result);
    if (!result.credit) {
      name.value = previous;
      return "GitHub linked. Save a display name for your shared contributor profile.";
    }
    return "GitHub linked. Your contributions are now together.";
  });
  el("unlink").onclick = () =>
    void act(async () => {
      const result = await contributorProfile({ action: "unlink" });
      renderProfile(result);
      return result.credit
        ? "GitHub unlinked. Your OADB sign-in still works."
        : "GitHub unlinked. Choose a display name for this sign-in.";
    });
}
onAuthChange((_, user) => {
  if (!user || (owner && user.id !== owner)) signedOut();
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) location.reload();
});
void init().catch(() => {
  notice.textContent = "Couldn’t load your profile. Reload to try again.";
});
