import { z } from "zod";
import { contributionTools } from "./tools";
import { loadCatalog } from "./catalog";

export interface ModelContext {
  registerTool(tool: {
    name: string;
    description: string;
    inputSchema: object;
    annotations: { readOnlyHint: boolean };
    execute(input: unknown): Promise<object>;
  }): Promise<void> | void;
  waitForToolsUntil?(pending: Promise<unknown>): void;
}

export function registerTools(context: ModelContext) {
  let catalog: ReturnType<typeof loadCatalog> | undefined;
  const tools = contributionTools(
    location.origin,
    () =>
      (catalog ??= loadCatalog().catch((error) => {
        catalog = undefined;
        throw error;
      })),
  );
  return Promise.all(
    tools.map(({ name, description, schema, execute }) =>
      context.registerTool({
        name,
        description,
        inputSchema: z.toJSONSchema(schema, { io: "input" }),
        annotations: { readOnlyHint: true },
        execute,
      }),
    ),
  );
}
