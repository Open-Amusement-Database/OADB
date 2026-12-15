import { sha256 } from "@noble/hashes/sha2.js";
import { hexToBytes } from "@noble/hashes/utils.js";
import type { Challenge } from "./verification";

self.onmessage = ({ data }: MessageEvent<Challenge>) => {
  const target = hexToBytes(data.target);
  const encoder = new TextEncoder();
  const prefix = data.salt + ":";
  for (let answer = 0; answer < data.limit; answer++) {
    const digest = sha256(encoder.encode(prefix + answer));
    if (target.every((byte, i) => digest[i] === byte)) {
      self.postMessage(answer);
      return;
    }
  }
  self.postMessage(null);
};
