import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { identifyPhoto } from "./identify-photo";

const create = vi.hoisted(() => vi.fn());
vi.mock("openai", () => {
  class APIError extends Error {
    status?: number;
  }
  class OpenAI {
    static APIError = APIError;
    responses = { create };
  }
  return { default: OpenAI };
});
const input = {
  image: "data:image/jpeg;base64,/9j/",
  park: "Test Park",
  candidates: [{ id: "attractions:ride", name: "Ride", kind: "attractions" }],
};
function request(
  body: unknown = input,
  headers: Record<string, string> = {},
  host = "https://oadb.example",
) {
  return new Request(`${host}/admin/api/identify-photo`, {
    method: "POST",
    headers: { origin: host, "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}
const options = { apiKey: "test-key" };
beforeEach(() => {
  create.mockReset();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation(async () => Response.json({ permissions: { push: true } })),
  );
  create.mockResolvedValue({
    status: "completed",
    output_text: JSON.stringify({
      targetKey: "attractions:ride",
      reason: "The name is visible on a sign.",
    }),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("photo recognition endpoint", () => {
  it("blocks anonymous, cross-origin and read-only users before inference", async () => {
    expect((await identifyPhoto(request(), options)).status).toBe(401);
    expect(
      (await identifyPhoto(request(input, { origin: "https://other.example" }), options)).status,
    ).toBe(403);
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ permissions: { push: false } }));
    expect(
      (await identifyPhoto(request(input, { authorization: "Bearer editor" }), options)).status,
    ).toBe(403);
    expect(create).not.toHaveBeenCalled();
  });

  it("allows authenticated writers and uses the configured model with private image input", async () => {
    const response = await identifyPhoto(request(input, { authorization: "Bearer editor" }), {
      ...options,
      model: "custom-vision-model",
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ targetKey: "attractions:ride" });
    const params = create.mock.calls[0][0];
    expect(params.model).toBe("custom-vision-model");
    expect(params.store).toBe(false);
    expect(params.input[0].content[1].image_url).toBe(input.image);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("allows loopback development without GitHub, but never production or a LAN hostname", async () => {
    expect(
      (
        await identifyPhoto(request(input, {}, "http://localhost:4321"), {
          ...options,
          localDevelopment: true,
        })
      ).status,
    ).toBe(200);
    expect(fetch).not.toHaveBeenCalled();
    expect((await identifyPhoto(request(input, {}, "http://localhost:4321"), options)).status).toBe(
      401,
    );
    expect(
      (
        await identifyPhoto(request(input, {}, "http://192.168.1.2:4321"), {
          ...options,
          localDevelopment: true,
        })
      ).status,
    ).toBe(401);
  });

  it("returns a useful missing-key error and rejects arbitrary image URLs", async () => {
    expect(
      (await identifyPhoto(request(input, { authorization: "Bearer editor" }), {})).status,
    ).toBe(503);
    expect(
      (
        await identifyPhoto(
          request(
            { ...input, image: "https://other.example/image.jpg" },
            { authorization: "Bearer editor" },
          ),
          options,
        )
      ).status,
    ).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });

  it("rejects oversized bodies without trusting Content-Length", async () => {
    const response = await identifyPhoto(
      request({ ...input, image: "x".repeat(4_500_001) }, { authorization: "Bearer editor" }),
      options,
    );
    expect(response.status).toBe(413);
    expect(create).not.toHaveBeenCalled();
  });

  it("accepts uncertainty and rejects invented subjects and incomplete output", async () => {
    create.mockResolvedValueOnce({
      status: "completed",
      output_text: JSON.stringify({ targetKey: null, reason: "No distinctive features." }),
    });
    expect(
      await (
        await identifyPhoto(request(input, { authorization: "Bearer editor" }), options)
      ).json(),
    ).toMatchObject({ targetKey: null });
    create.mockResolvedValueOnce({
      status: "completed",
      output_text: JSON.stringify({ targetKey: "invented", reason: "Guess" }),
    });
    expect(
      (await identifyPhoto(request(input, { authorization: "Bearer editor" }), options)).status,
    ).toBe(502);
    create.mockResolvedValueOnce({ status: "incomplete", output_text: "{}" });
    expect(
      (await identifyPhoto(request(input, { authorization: "Bearer editor" }), options)).status,
    ).toBe(502);
  });
});
