import { getUser, verifyRequestOrigin } from "@netlify/identity";
import { getStore } from "@netlify/blobs";
import { createChallenge, verifyChallenge } from "../../src/contributions/verification";
import { profileFor } from "../../src/contributions/profiles";
import { maxPhotoBytes, suggestion } from "../../src/contributions/model";
import { ContributionError, githubApp } from "../../src/contributions/github";
import { publishSuggestion, submissionKey } from "../../src/contributions/publish";
import {
  describeEntry,
  historyStore,
  isToday,
  receiptKey,
  type Receipt,
} from "../../src/contributions/history";
import { serverCatalog } from "../../src/contributions/server-catalog";

export default async function submit(request: Request) {
  if (!["GET", "POST"].includes(request.method))
    return new Response(null, { status: 405, headers: { Allow: "GET, POST" } });
  if (request.method === "POST") {
    try {
      verifyRequestOrigin(request);
    } catch {
      return Response.json({ error: "Submit from the OADB contribution page." }, { status: 403 });
    }
  }
  try {
    const user = await getUser();
    if (!user) throw new ContributionError("Sign in to submit your contribution.", 401);
    const { credit, githubId } = await profileFor(user);
    if (!credit) throw new ContributionError("Choose your public name in account setup.", 403);
    const store = getStore({ name: "contributor-verification", consistency: "strong" });
    const verified = Boolean(
      user.invitedAt || user.appMetadata?.oadbVerified === true || (await store.get(user.id)),
    );
    if (request.method === "GET") {
      const challenge = verified ? null : createChallenge("contributor", user.id);
      return Response.json({ challenge }, { headers: { "Cache-Control": "private, no-store" } });
    }
    const form = await request.formData().catch(() => {
      throw new ContributionError("Invalid contribution form.");
    });
    if (
      (form.has("displayedCredit") && form.get("displayedCredit") !== credit) ||
      (form.has("displayedGitHub") && form.get("displayedGitHub") !== String(githubId ?? ""))
    )
      throw new ContributionError(
        "Your public credit changed. Reload your saved draft to confirm it.",
        409,
      );
    const payload = form.get("suggestion");
    if (typeof payload !== "string" || payload.length > 16000)
      throw new ContributionError("Invalid contribution.");
    let raw: unknown;
    try {
      raw = JSON.parse(payload);
    } catch {
      throw new ContributionError("Invalid contribution.");
    }
    const parsed = suggestion.safeParse(raw);
    if (!parsed.success) throw new ContributionError(parsed.error.issues[0].message);
    const files = form.getAll("photo");
    if (files.length !== parsed.data.photoCaptions.length)
      throw new ContributionError("The photo list is incomplete.");
    let size = 0;
    const photos: Buffer[] = [];
    for (const file of files) {
      if (typeof file === "string" || file.type !== "image/jpeg" || !file.size)
        throw new ContributionError("Choose a prepared JPEG.");
      size += file.size;
      if (size > maxPhotoBytes)
        throw new ContributionError("Use up to 3 MB of prepared photos per suggestion.");
      photos.push(Buffer.from(await file.arrayBuffer()));
    }
    if (!verified) {
      if (!verifyChallenge("contributor", user.id, form.get("challenge")))
        throw new ContributionError("Complete the one-time account check and try again.", 403);
      await store.set(user.id, "verified");
    }
    const catalog = await serverCatalog(new URL(request.url));
    const entry = describeEntry(catalog, parsed.data);
    if (!entry) throw new ContributionError("Open the current OADB page for this record.", 409);
    const history = historyStore();
    const key = submissionKey(user.id, parsed.data, photos);
    const path = receiptKey(user.id, entry.parkId, key);
    const previous: Receipt | null = await history.get(path, { type: "json" });
    if (previous) return Response.json({ url: previous.url });
    const appendTo = form.get("appendTo");
    let batch;
    if (appendTo !== null) {
      if (entry.written || typeof appendTo !== "string" || !/^[0-9a-f]{32}$/.test(appendTo))
        throw new ContributionError("Only photos and locations can be grouped.");
      // Scope the lookup to the authenticated account and the park from the published catalog.
      const first: Receipt | null = await history.get(receiptKey(user.id, entry.parkId, appendTo), {
        type: "json",
      });
      if (!first || first.written || first.batchKey !== appendTo)
        throw new ContributionError("This contribution is unavailable. Reload to try again.", 409);
      if (isToday(first.submittedAt, String(form.get("timeZone"))))
        batch = {
          key: appendTo,
          number: first.number,
          parkId: first.parkId,
          parkName: first.parkName,
        };
    }
    const pull = await publishSuggestion(
      githubApp(),
      { id: user.id, credit, githubId },
      parsed.data,
      photos,
      batch,
      catalog.attractions,
    );
    const appended = pull.number === batch?.number;
    const receipt: Receipt = {
      ...entry,
      ...(!entry.written && !appended && { batchKey: key }),
      number: pull.number,
      url: pull.html_url,
      submittedAt: new Date().toISOString(),
    };
    await history.setJSON(path, receipt, { onlyIfNew: true });
    return Response.json({ url: receipt.url, appended });
  } catch (error) {
    if (error instanceof ContributionError)
      return Response.json({ error: error.message }, { status: error.status });
    console.error(
      "Contribution failed",
      error instanceof Error && "status" in error ? error.status : "unexpected error",
    );
    return Response.json(
      {
        error:
          "OADB could not finish submitting the contribution. Your draft is saved locally. Try again.",
      },
      { status: 502 },
    );
  }
}
export const config = { path: "/api/contributions" };
