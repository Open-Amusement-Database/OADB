import { createHash } from "node:crypto";
import { afterEach, expect, test, vi } from "vitest";
import signup from "../../netlify/functions/contributor-signup";
import signupChallenge from "../../netlify/functions/signup-challenge";
import { type Challenge, verifyChallenge } from "./verification";

function solve({ iat, salt, target, signature, limit }: Challenge) {
  for (let answer = 0; answer < limit; answer++) {
    if (
      createHash("sha256")
        .update(salt + ":" + answer)
        .digest("hex") === target
    )
      return { iat, salt, signature, answer };
  }
  throw new Error("Unsolvable challenge");
}

const email = "visitor@example.org";
const request = () =>
  new Request("https://oadb.fyi/api/signup-challenge", {
    method: "POST",
    body: JSON.stringify({ email: "  Visitor@example.org " }),
  });

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

test("proofs bind the purpose, data and solution, allowing retries only until expiry", async () => {
  vi.stubEnv("OADB_POW_SECRET", "test-key");
  vi.useFakeTimers();
  const response = await signupChallenge(request());
  expect(response.headers.get("cache-control")).toBe("no-store");
  const challenge = await response.json();
  expect(JSON.stringify(challenge)).not.toContain(email);
  const proof = solve(challenge);
  const token = JSON.stringify(proof);
  const check = () => verifyChallenge("signup", email, token);
  expect(check()).toBe(true);
  expect(verifyChallenge("signup", "other@example.org", token)).toBe(false);
  expect(verifyChallenge("contributor", email, token)).toBe(false);
  for (const change of [
    { iat: proof.iat - 1 },
    { salt: "0".repeat(32) },
    { answer: proof.answer + 1 },
    { signature: "1".repeat(64) },
  ]) {
    expect(verifyChallenge("signup", email, JSON.stringify({ ...proof, ...change }))).toBe(false);
  }

  const deny = vi.fn();
  const user = {
    id: "visitor",
    email: "VISITOR@example.org",
    userMetadata: { signupChallenge: token, name: "Visitor" },
  };
  const result = await signup.userValidate({ user, deny });
  expect(result?.user.appMetadata?.oadbVerified).toBe(true);
  expect(result?.user.userMetadata).toEqual({ name: "Visitor" });
  expect(deny).not.toHaveBeenCalled();
  await signup.userValidate({ user: { ...user, email: "other@example.org" }, deny });
  expect(deny).toHaveBeenCalledOnce();

  vi.setSystemTime(proof.iat - 1);
  expect(check()).toBe(false);
  vi.setSystemTime(proof.iat + 299999);
  expect(check()).toBe(true);
  vi.setSystemTime(proof.iat + 300000);
  expect(check()).toBe(false);
});

test("missing configuration and malformed proofs fail closed without blocking invitations or OAuth", async () => {
  vi.stubEnv("OADB_POW_SECRET", "");
  expect((await signupChallenge(request())).status).toBe(503);
  const deny = vi.fn();
  await signup.userValidate({ user: { id: "visitor", email }, deny });
  await signup.userValidate({ user: { id: "visitor", email, invitedAt: "2026-01-01" }, deny });
  await signup.userValidate({ user: { id: "visitor", provider: "github" }, deny });
  expect(deny).toHaveBeenCalledOnce();
  vi.stubEnv("OADB_POW_SECRET", "test-key");
  for (const value of ["", null, 123, "{}", "{", "a".repeat(513)]) {
    expect(verifyChallenge("signup", email, value)).toBe(false);
  }
});
