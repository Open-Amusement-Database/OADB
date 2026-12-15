import {
  acceptInvite,
  getSettings,
  getUser,
  handleAuthCallback,
  login,
  oauthLogin,
  requestPasswordRecovery,
  signup,
  updateUser,
} from "@netlify/identity";
import { contributorProfile } from "./profile-client";
import { publicCredit } from "./credit";
import { solveChallenge } from "./challenge";

function element<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T;
}

const form = element<HTMLFormElement>("auth-form");
const title = element("auth-title");
const notice = element("notice");
const email = element<HTMLInputElement>("email");
const password = element<HTMLInputElement>("password");
const submit = element("login");
const register = element("register");
const recover = element("recover");
const next = element<HTMLAnchorElement>("continue");
const draftId = new URLSearchParams(location.search).get("draft");
const oauthDraft = "oadb:oauth-draft";
const addPassword = "oadb:add-password";
let duplicateEmail = "";
let destination = new URLSearchParams(location.search).has("profile") ? "/profile" : "";

function reviewUrl(id: string) {
  return "/contribute?review=" + encodeURIComponent(id);
}

function showMessage(heading: string, text: string) {
  form.hidden = true;
  password.value = "";
  title.textContent = heading;
  notice.textContent = text;
  next.hidden = false;
  title.focus();
}

async function finish(id: string | null, heading: string, githubLogin = false) {
  const user = await getUser();
  if (!user) throw new Error("Please sign in again to finish setting up your account.");
  const profile = element<HTMLFormElement>("profile-form");
  const link = await contributorProfile().catch(() => null);
  if (githubLogin && user.provider === "email" && !link?.githubId)
    destination = "/profile?link&match";
  if (link?.githubId && !publicCredit(user) && link.credit) {
    await updateUser({ data: { oadb_credit: link.credit } });
    complete(id, heading);
    return;
  }
  if (!publicCredit(user)) {
    if (id) history.replaceState(null, "", "/account?draft=" + encodeURIComponent(id));
    form.hidden = next.hidden = true;
    password.value = "";
    title.textContent = "Choose your public name";
    notice.textContent =
      "This name appears with your contributions on OADB and GitHub. A nickname is fine.";
    if (link?.githubId)
      notice.textContent =
        "Your public name and contribution history are shared with other OADB sign-ins linked to GitHub account #" +
        link.githubId +
        ".";
    element("suggest-link").hidden = !!link?.githubId || !!destination;
    profile.hidden = false;
    const credit = element<HTMLInputElement>("credit");
    credit.focus();
    profile.onsubmit = (event) => {
      event.preventDefault();
      void act(async () => {
        const name = credit.value.trim();
        if (!name) throw new Error("Enter a public name.");
        const updated = await updateUser({ data: { oadb_credit: name } });
        if (!publicCredit(updated)) throw new Error("Couldn’t save your public name. Try again.");
        if (link?.githubId) await contributorProfile({ action: "credit" });
        if (element<HTMLInputElement>("link-after").checked) destination = "/profile?link";
        else if (!link?.githubId) element("link-github").hidden = false;
        profile.hidden = true;
        complete(id, heading);
      });
    };
    return;
  }
  complete(id, heading);
}

function complete(id: string | null, heading: string) {
  if (destination) {
    const target = new URL(destination, location.origin);
    if (id) target.searchParams.set("draft", id);
    location.replace(target);
    return;
  }
  if (id) {
    location.replace(reviewUrl(id));
    return;
  }
  showMessage(heading, "You’re signed in to OADB.");
}

async function act(operation: () => Promise<void>) {
  if (form.inert) return;
  const profile = element("profile-form");
  form.inert = profile.inert = true;
  element("error").textContent = "";
  try {
    await operation();
  } catch (error) {
    element("error").textContent = error instanceof Error ? error.message : "Please try again.";
  } finally {
    element("signup-status").textContent = "";
    form.inert = profile.inert = false;
  }
}

// Email links often open a new tab. Match the return draft to this specific account.
function takeDraft(key: string) {
  const id = localStorage.getItem(key);
  localStorage.removeItem(key);
  return id;
}

async function init() {
  const callback = await handleAuthCallback();
  if (callback?.type === "invite" || callback?.type === "recovery") {
    const invite = callback.type === "invite";
    title.textContent = invite ? "Choose your password" : "Reset your password";
    notice.textContent = invite ? "Set a password to accept your OADB invitation." : "";
    element("password-label").textContent = "New password";
    password.autocomplete = "new-password";
    submit.textContent = invite ? "Create account" : "Save password";
    form.hidden = false;
    form.onsubmit = (event) => {
      event.preventDefault();
      void act(async () => {
        if (callback.token && invite) {
          const user = await acceptInvite(callback.token, password.value);
          // Some Identity installations accept the invite without setting a session cookie.
          if (!(await getUser()) && user.email) await login(user.email, password.value);
          await finish(null, "Your account is ready");
        } else {
          const user = await updateUser({ password: password.value });
          await finish(takeDraft("oadb:reset:" + user.email?.toLowerCase()), "Password updated");
        }
      });
    };
    return;
  }
  if (callback?.user) {
    if (callback.type === "oauth") {
      const id = sessionStorage.getItem(oauthDraft);
      sessionStorage.removeItem(oauthDraft);
      const requestedEmail = sessionStorage.getItem(addPassword);
      sessionStorage.removeItem(addPassword);
      if (
        callback.user.provider === "github" &&
        requestedEmail &&
        requestedEmail === callback.user.email?.toLowerCase()
      )
        destination = "/profile?password";
      await finish(id, "You’re signed in", true);
    } else if (callback.type === "confirmation") {
      const id = takeDraft("oadb:signup:" + callback.user.id);
      await finish(id, "Your account is ready");
    } else {
      await finish(null, "Email updated");
    }
    return;
  }

  if (await getUser()) {
    await finish(draftId, "Welcome back");
    return;
  }
  if (draftId) {
    next.href = reviewUrl(draftId);
    next.textContent = "← Back to your suggestion";
    next.hidden = false;
  }
  const settings = await getSettings().catch(() => null);
  if (!settings) {
    showMessage(
      "Sign-in is unavailable",
      draftId
        ? "Your suggestion is saved in this browser. You can return to it and sign in later."
        : "Please try again later.",
    );
    return;
  }
  const canRegister = !settings.disableSignup;
  title.textContent = canRegister ? "Sign in or create an account" : "Sign in to OADB";
  notice.textContent = draftId ? "We’ll return you to your suggestion for review." : "";
  email.disabled = false;
  element("email-label").hidden = false;
  element("github-option").hidden = !settings.providers.github;
  recover.hidden = false;
  register.hidden = !canRegister;
  element("github-login").onclick = () => {
    if (duplicateEmail && duplicateEmail === email.value.trim().toLowerCase())
      sessionStorage.setItem(addPassword, duplicateEmail);
    else sessionStorage.removeItem(addPassword);
    if (draftId) sessionStorage.setItem(oauthDraft, draftId);
    else sessionStorage.removeItem(oauthDraft);
    try {
      oauthLogin("github");
    } catch (err) {
      // The SDK starts navigation and then throws this sentinel.
      if (!(err instanceof Error) || !err.message.includes("Redirecting")) {
        sessionStorage.removeItem(oauthDraft);
        element("error").textContent = "GitHub sign-in could not start.";
      }
    }
  };
  recover.onclick = () => {
    if (!email.reportValidity()) return;
    void act(async () => {
      await requestPasswordRecovery(email.value);
      if (draftId) localStorage.setItem("oadb:reset:" + email.value.toLowerCase(), draftId);
      showMessage("Check your email", "Follow the link to reset your password.");
    });
  };
  form.onsubmit = (event) => {
    event.preventDefault();
    void act(async () => {
      if (canRegister && event.submitter === register) {
        const address = email.value.trim();
        element("signup-status").textContent = "Checking your signup…";
        const response = await fetch("/api/signup-challenge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: address }),
        });
        if (!response.ok) throw new Error("Couldn’t start signup. Please try again later.");
        const signupChallenge = await solveChallenge(await response.json());
        let user;
        try {
          user = await signup(address, password.value, { signupChallenge });
        } catch (reason) {
          if (
            !(reason instanceof Error) ||
            !/already (?:been )?(?:registered|in use|exists|taken)/i.test(reason.message)
          )
            throw reason;
          duplicateEmail = address.toLowerCase();
          password.value = "";
          title.textContent = "Sign in to your existing account";
          notice.textContent = settings.providers.github
            ? "If you joined with GitHub, continue with GitHub to add a password to the same account. Otherwise, sign in with your existing password."
            : "Enter your existing password or choose Forgot password.";
          password.focus();
          return;
        }
        if (!user.confirmedAt) {
          if (draftId) localStorage.setItem("oadb:signup:" + user.id, draftId);
          showMessage(
            "Check your email",
            draftId
              ? "Open the confirmation link in this browser to return to your suggestion."
              : "Open the confirmation link to finish creating your account.",
          );
          return;
        }
      }
      await login(email.value, password.value);
      await finish(draftId, "Welcome to OADB");
    });
  };
  form.hidden = false;
}

void init().catch((error) => {
  history.replaceState(null, "", location.pathname + location.search);
  showMessage(
    "Couldn’t open your account",
    error instanceof Error ? error.message : "Please try again.",
  );
});
