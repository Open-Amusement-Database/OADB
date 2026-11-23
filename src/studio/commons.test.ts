import { describe, expect, it, vi } from "vitest";
import {
  CommonsImportError,
  commonsLicenseId,
  commonsFileTitle,
  importCommonsImage,
  isSupportedCommonsLicense,
} from "./commons";

const imageBytes = new TextEncoder().encode("image bytes");
const imageSha1 = "fc85466519f6d1f94ac51c96b3a7e41b8f8a0207";

function apiPayload(overrides: Record<string, unknown> = {}) {
  return {
    query: {
      pages: [
        {
          title: "File:Walibi Belgium Entrée.jpg",
          imageinfo: [
            {
              url: "https://upload.wikimedia.org/example.jpg",
              descriptionurl:
                "https://commons.wikimedia.org/wiki/File:Walibi_Belgium_Entr%C3%A9e.jpg",
              mime: "image/jpeg",
              size: imageBytes.byteLength,
              width: 2048,
              height: 1536,
              sha1: imageSha1,
              extmetadata: {
                Artist: { value: '<a href="/wiki/User:Example">Benjilambrecht</a>' },
                ImageDescription: { value: "The <b>Walibi Belgium</b> entrance" },
                UsageTerms: { value: "Creative Commons Attribution-Share Alike 3.0" },
                LicenseShortName: { value: "CC BY-SA 3.0" },
                LicenseUrl: { value: "http://creativecommons.org/licenses/by-sa/3.0" },
                Restrictions: { value: "" },
              },
              ...overrides,
            },
          ],
        },
      ],
    },
  };
}

function mockFetch(overrides: Record<string, unknown> = {}) {
  return vi.fn(async (input: string | URL | Request) =>
    String(input).startsWith("https://commons.wikimedia.org/w/api.php")
      ? new Response(JSON.stringify(apiPayload(overrides)), {
          headers: { "content-type": "application/json" },
        })
      : new Response(imageBytes, { headers: { "content-type": "image/jpeg" } }),
  ) as unknown as typeof fetch;
}

const fastOptions = { minIntervalMs: 0, sleep: async () => undefined };

describe("Wikimedia Commons imports", () => {
  it("accepts and normalizes Commons file URLs", () => {
    expect(
      commonsFileTitle("https://commons.wikimedia.org/wiki/File:Walibi_Belgium_Entr%C3%A9e.jpg"),
    ).toBe("File:Walibi Belgium Entrée.jpg");
    expect(() => commonsFileTitle("https://en.wikipedia.org/wiki/Walibi_Belgium")).toThrow(
      CommonsImportError,
    );
  });

  it("only accepts the supported Creative Commons license families", () => {
    expect(isSupportedCommonsLicense("https://creativecommons.org/licenses/by/4.0/")).toBe(true);
    expect(isSupportedCommonsLicense("https://creativecommons.org/licenses/by-sa/3.0")).toBe(true);
    expect(isSupportedCommonsLicense("https://creativecommons.org/publicdomain/zero/1.0/")).toBe(
      true,
    );
    expect(isSupportedCommonsLicense("http://creativecommons.org/licenses/by-sa/3.0/")).toBe(true);
    expect(commonsLicenseId("http://creativecommons.org/publicdomain/zero/1.0/deed.en")).toBe(
      "cc0-1-0",
    );
    expect(isSupportedCommonsLicense("http://licenses.creativecommons.org/licenses/by/4.0/")).toBe(
      false,
    );
    expect(isSupportedCommonsLicense("https://creativecommons.org/licenses/by-nc/4.0/")).toBe(
      false,
    );
    expect(isSupportedCommonsLicense("https://example.com/license")).toBe(false);
  });

  it("downloads a verified image and maps its attribution metadata", async () => {
    const fetcher = mockFetch();
    const imported = await importCommonsImage(
      "https://commons.wikimedia.org/wiki/File:Walibi_Belgium_Entr%C3%A9e.jpg",
      fetcher,
      fastOptions,
    );

    expect(imported.file.name).toBe("walibi-belgium-entree.jpg");
    expect(imported.file.size).toBe(imageBytes.byteLength);
    expect(imported.metadata).toEqual({
      attribution: "Benjilambrecht",
      attributionUrl: "https://commons.wikimedia.org/wiki/File:Walibi_Belgium_Entr%C3%A9e.jpg",
      licenseId: "cc-by-sa-3-0",
      sources: [
        {
          name: "Wikimedia Commons — File:Walibi Belgium Entrée.jpg",
          url: "https://commons.wikimedia.org/wiki/File:Walibi_Belgium_Entr%C3%A9e.jpg",
          description: "Original image and licensing metadata.",
        },
      ],
    });
    expect(imported.licenseName).toBe("Creative Commons Attribution-Share Alike 3.0");
    expect(imported.licenseUrl).toBe("https://creativecommons.org/licenses/by-sa/3.0");
    expect(imported.description).toBe("The Walibi Belgium entrance");
    expect(fetcher).toHaveBeenCalledTimes(2);
    const firstCall = vi.mocked(fetcher).mock.calls[0];
    const firstHeaders = new Headers((firstCall?.[1] as RequestInit | undefined)?.headers);
    expect(firstHeaders.get("User-Agent")).toMatch(/^OADB\//);
    expect(firstHeaders.get("Api-User-Agent")).toMatch(/^OADB\//);
  });

  it("retries Commons 429 responses using Retry-After before succeeding", async () => {
    let apiAttempts = 0;
    const sleeps: number[] = [];
    const fetcher = vi.fn(async (input: string | URL | Request) => {
      if (String(input).startsWith("https://commons.wikimedia.org/w/api.php")) {
        apiAttempts += 1;
        if (apiAttempts === 1)
          return new Response("rate limited", {
            status: 429,
            headers: { "retry-after": "2" },
          });
        return new Response(JSON.stringify(apiPayload()), {
          headers: { "content-type": "application/json" },
        });
      }
      return new Response(imageBytes, { headers: { "content-type": "image/jpeg" } });
    });

    const imported = await importCommonsImage(
      "https://commons.wikimedia.org/wiki/File:Walibi_Belgium_Entr%C3%A9e.jpg",
      fetcher as unknown as typeof fetch,
      {
        minIntervalMs: 0,
        sleep: async (ms) => {
          sleeps.push(ms);
        },
      },
    );

    expect(imported.sha1).toBe(imageSha1);
    expect(apiAttempts).toBe(2);
    expect(sleeps).toContain(2_000);
  });

  it.each([
    "https://creativecommons.org/licenses/by/2.0/",
    "http://creativecommons.org/licenses/by/2.0/",
    "https://creativecommons.org/licenses/by/2.0/deed.en",
  ])("imports CC BY 2.0 images with license URL %s", async (licenseUrl) => {
    const imported = await importCommonsImage(
      "https://commons.wikimedia.org/wiki/File:Example.jpg",
      mockFetch({
        extmetadata: {
          Artist: { value: "Example photographer" },
          UsageTerms: { value: "Creative Commons Attribution 2.0 Generic" },
          LicenseUrl: { value: licenseUrl },
        },
      }),
      fastOptions,
    );

    expect(imported.metadata.licenseId).toBe("cc-by-2-0");
    expect(imported.metadata.attribution).toBe("Example photographer");
    expect(imported.file.size).toBe(imageBytes.byteLength);
  });

  it("blocks unsupported licenses and mismatched downloads", async () => {
    await expect(
      importCommonsImage(
        "https://commons.wikimedia.org/wiki/File:Example.jpg",
        mockFetch({
          extmetadata: {
            Artist: { value: "Example" },
            UsageTerms: { value: "CC BY-NC 4.0" },
            LicenseUrl: { value: "https://creativecommons.org/licenses/by-nc/4.0/" },
          },
        }),
        fastOptions,
      ),
    ).rejects.toThrow("license is not supported");

    await expect(
      importCommonsImage(
        "https://commons.wikimedia.org/wiki/File:Example.jpg",
        mockFetch({ sha1: "0000000000000000000000000000000000000000" }),
        fastOptions,
      ),
    ).rejects.toThrow("checksum does not match");
  });
});
