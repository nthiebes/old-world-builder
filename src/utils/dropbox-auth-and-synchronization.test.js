import { describe, expect, test } from "vitest";
import { getDropboxRedirectUri } from "./dropbox-auth-and-synchronization";

describe("getDropboxRedirectUri", () => {
  test("keeps the project-site base path on GitHub Pages", () => {
    expect(
      getDropboxRedirectUri(
        "https://pexegouva.github.io",
        "/old-world-builder-pexegouva/",
      ),
    ).toBe("https://pexegouva.github.io/old-world-builder-pexegouva/");
  });

  test("targets the local dev server root", () => {
    expect(getDropboxRedirectUri("http://localhost:5173", "/")).toBe(
      "http://localhost:5173/",
    );
  });
});
