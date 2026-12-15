import type { Challenge } from "./verification";

export async function solveChallenge(challenge: Challenge): Promise<string> {
  const worker = new Worker(new URL("./solve.worker.ts", import.meta.url), { type: "module" });
  try {
    const answer = await new Promise<number>((resolve, reject) => {
      const fail = () =>
        reject(new Error("Couldn’t complete the account check. Please try again."));
      worker.onmessage = ({ data }) => (data === null ? fail() : resolve(data));
      worker.onerror = fail;
      worker.postMessage(challenge);
    });
    const { iat, salt, signature } = challenge;
    return JSON.stringify({ iat, salt, signature, answer });
  } finally {
    worker.terminate();
  }
}
