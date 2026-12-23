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

  it("queries a raw Commons title without treating it as a file URL", async () => {
    const fetcher = mockFetch();
    await importCommonsImage("File:Entrée_100% & Falls.jpg", fetcher, fastOptions);
    const url = new URL(String(vi.mocked(fetcher).mock.calls[0][0]));
    expect(url.searchParams.get("titles")).toBe("File:Entrée 100% & Falls.jpg");
    for (const invalid of ["File:", "file:///tmp/x", "File:a.jpg|File:b.jpg"])
      expect(() => commonsFileTitle(invalid)).toThrow(CommonsImportError);
  });

  it("retries a transient network failure before importing", async () => {
    const fetcher = mockFetch();
    vi.mocked(fetcher).mockRejectedValueOnce(new TypeError("fetch failed"));
    await importCommonsImage("File:Example.jpg", fetcher, { ...fastOptions, maxRetries: 1 });
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it("recognizes the supported Creative Commons license URLs", () => {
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

  it("imports an explicit PD-self release and rejects an unspecified public domain claim", async () => {
    const extmetadata = {
      Artist: { value: "Example photographer" },
      LicenseShortName: { value: "Public domain" },
      Copyrighted: { value: "False" },
    };
    const url = "https://commons.wikimedia.org/wiki/File:Example.jpg";
    const imported = await importCommonsImage(
      url,
      mockFetch({ extmetadata: { ...extmetadata, Permission: { value: "PD-self" } } }),
      fastOptions,
    );
    expect(imported.metadata.licenseId).toBe("commons-pd-self");
    expect(imported.licenseUrl).toBe("https://commons.wikimedia.org/wiki/Template:PD-self");
    await expect(importCommonsImage(url, mockFetch({ extmetadata }), fastOptions)).rejects.toThrow(
      "complete license metadata",
    );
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

  it("falls back to a downscaled thumbnail when the original exceeds 15 MB", async () => {
    const thumbBytes = new TextEncoder().encode("downscaled jpeg");
    const thumbSha1 = await crypto.subtle
      .digest("SHA-1", thumbBytes.buffer)
      .then((d) => [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join(""));

    const fetcher = vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      if (url.startsWith("https://commons.wikimedia.org/w/api.php")) {
        const parsed = new URL(url);
        const requestedWidth = parsed.searchParams.get("iiurlwidth");
        if (!requestedWidth) {
          return new Response(
            JSON.stringify(
              apiPayload({
                size: 20 * 1024 * 1024,
                width: 4000,
                height: 3000,
              }),
            ),
            { headers: { "content-type": "application/json" } },
          );
        }
        return new Response(
          JSON.stringify(
            apiPayload({
              size: 20 * 1024 * 1024,
              width: 4000,
              height: 3000,
              thumburl: `https://upload.wikimedia.org/thumb/${requestedWidth}px-example.jpg`,
              thumbwidth: Number(requestedWidth),
              thumbheight: Math.round((Number(requestedWidth) * 3) / 4),
              thumbmime: "image/jpeg",
            }),
          ),
          { headers: { "content-type": "application/json" } },
        );
      }
      expect(url).toBe("https://upload.wikimedia.org/thumb/2560px-example.jpg");
      return new Response(thumbBytes, { headers: { "content-type": "image/jpeg" } });
    });

    const imported = await importCommonsImage(
      "https://commons.wikimedia.org/wiki/File:Walibi_Belgium_Entr%C3%A9e.jpg",
      fetcher as unknown as typeof fetch,
      fastOptions,
    );

    expect(imported.width).toBe(2560);
    expect(imported.height).toBe(1920);
    expect(imported.sha1).toBe(thumbSha1);
    expect(imported.file.size).toBe(thumbBytes.byteLength);
    expect(imported.metadata.sources[0]?.description).toBe(
      "Original image page and licensing metadata (downscaled derivative imported from Wikimedia Commons).",
    );
  });

  it("steps down to smaller thumbnail widths and errors when none fit under 15 MB", async () => {
    const fittingBytes = new TextEncoder().encode("1280px jpeg");
    const oversizedThumb = new Uint8Array(15 * 1024 * 1024 + 1);

    const stepDownFetcher = vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      if (url.startsWith("https://commons.wikimedia.org/w/api.php")) {
        const requestedWidth = new URL(url).searchParams.get("iiurlwidth");
        if (!requestedWidth) {
          return new Response(
            JSON.stringify(apiPayload({ size: 25 * 1024 * 1024, width: 5472, height: 3648 })),
            { headers: { "content-type": "application/json" } },
          );
        }
        return new Response(
          JSON.stringify(
            apiPayload({
              size: 25 * 1024 * 1024,
              width: 5472,
              height: 3648,
              thumburl: `https://upload.wikimedia.org/thumb/${requestedWidth}px-example.jpg`,
              thumbwidth: Number(requestedWidth),
              thumbheight: Math.round((Number(requestedWidth) * 2) / 3),
              thumbmime: "image/jpeg",
            }),
          ),
          { headers: { "content-type": "application/json" } },
        );
      }
      if (url.includes("2560px")) {
        return new Response(oversizedThumb, { headers: { "content-type": "image/jpeg" } });
      }
      return new Response(fittingBytes, { headers: { "content-type": "image/jpeg" } });
    });

    const imported = await importCommonsImage(
      "https://commons.wikimedia.org/wiki/File:Walibi_Belgium_Entr%C3%A9e.jpg",
      stepDownFetcher as unknown as typeof fetch,
      fastOptions,
    );
    expect(imported.width).toBe(1280);
    expect(imported.file.size).toBe(fittingBytes.byteLength);

    await expect(
      importCommonsImage(
        "https://commons.wikimedia.org/wiki/File:Example.jpg",
        mockFetch({ size: 20 * 1024 * 1024, width: 4000, height: 3000 }),
        fastOptions,
      ),
    ).rejects.toThrow("larger than the 15 MB upload limit");
  });
});
