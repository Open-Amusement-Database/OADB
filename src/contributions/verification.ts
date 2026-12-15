import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { z } from "zod";

const limit = 262144;
const lifetime = 5 * 60 * 1000;

const proofSchema = z.object({
  iat: z.number().int(),
  salt: z.string().regex(/^[0-9a-f]{32}$/),
  answer: z.number().int().min(0).lt(limit),
  signature: z.string().regex(/^[0-9a-f]{64}$/),
});

function sign(
  secret: string,
  purpose: string,
  data: string,
  iat: number,
  salt: string,
  answer: number,
) {
  return createHmac("sha256", secret)
    .update(JSON.stringify([purpose, data, iat, salt, answer]))
    .digest();
}

export function createChallenge(purpose: string, data: string) {
  const secret = process.env.OADB_POW_SECRET;
  if (!secret) throw new Error("Missing proof-of-work signing key.");
  const iat = Date.now();
  const salt = randomBytes(16).toString("hex");
  const answer = randomInt(limit);
  // Only the server knows the answer when issuing the challenge. The client must
  // recover it from the salted digest before it can return a valid signed proof.
  return {
    iat,
    salt,
    limit,
    target: createHash("sha256")
      .update(salt + ":" + answer)
      .digest("hex"),
    signature: sign(secret, purpose, data, iat, salt, answer).toString("hex"),
  };
}
export type Challenge = ReturnType<typeof createChallenge>;

// Retries for the same purpose and data are allowed until expiry.
export function verifyChallenge(purpose: string, data: string, proof: unknown) {
  const secret = process.env.OADB_POW_SECRET;
  if (!secret || typeof proof !== "string" || proof.length > 512) return false;
  try {
    const { iat, salt, answer, signature } = proofSchema.parse(JSON.parse(proof));
    const age = Date.now() - iat;
    if (age < 0 || age >= lifetime) return false;
    const expected = sign(secret, purpose, data, iat, salt, answer);
    return timingSafeEqual(expected, Buffer.from(signature, "hex"));
  } catch {
    return false;
  }
}
