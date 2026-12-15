import { expect, it } from "vitest";
import { collections } from "./core/collections";
import { normalizeRecord, schemaFields } from "./forms/schema-fields";

const question = {
  question: "Where was the entrance?",
  description: "A dated map would help.",
  leads: [{ name: "Archive", url: "https://example.org/map" }],
};

for (const collection of ["parks", "attractions"] as const) {
  const definition = collections[collection];
  const base = {
    id: "example",
    slug: "example",
    name: "Example",
    status: "operating",
    ...(collection === "parks"
      ? { address: { countryCode: "NL", locality: "Town" } }
      : { parkId: "park" }),
  };

  it(`round-trips public questions in Studio and clears the last one on ${collection}`, () => {
    const data = { ...base, openQuestions: [question] };
    const state = { entries: [], files: [], revision: "test", backend: {} } as never;
    const field = schemaFields(definition, state, data).find((f) => f.name === "openQuestions");
    expect(field).toMatchObject({ kind: "array", tab: "Open questions" });
    const save = (openQuestions: unknown[]) =>
      definition.schema.parse(
        normalizeRecord(definition.schema as never, { ...base, openQuestions }),
      );
    expect(save([question])).toMatchObject({ openQuestions: [question] });
    expect(save([{ ...question, leads: [] }])).toMatchObject({
      openQuestions: [{ question: question.question }],
    });
    expect(JSON.stringify(save([]))).not.toContain("openQuestions");
  });

  it(`rejects duplicate questions, private fields and unsafe links on ${collection}`, () => {
    for (const openQuestions of [
      [question, question],
      [{ ...question, notes: "internal" }],
      [{ ...question, question: " " }],
      [{ ...question, leads: [{ name: "Bad link", url: "javascript:alert(1)" }] }],
    ]) {
      expect(definition.schema.safeParse({ ...base, openQuestions }).success).toBe(false);
    }
  });
}
