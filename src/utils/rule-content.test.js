import { describe, expect, test } from "vitest";
import { escapeHtml, resolveRuleHref, sanitizeClass } from "./rule-content";

describe("resolveRuleHref", () => {
  test("resolves tow.whfb.app paths and keeps http(s) links", () => {
    expect(resolveRuleHref("/special-rules/hatred")).toBe(
      "https://tow.whfb.app/special-rules/hatred",
    );
    expect(resolveRuleHref("https://tow.whfb.app/unit/foo")).toBe(
      "https://tow.whfb.app/unit/foo",
    );
  });

  test("rejects script and unsafe URLs", () => {
    expect(resolveRuleHref("javascript:alert(1)")).toBeNull();
    expect(
      resolveRuleHref("data:text/html,<script>alert(1)</script>"),
    ).toBeNull();
    expect(resolveRuleHref("")).toBeNull();
  });
});

describe("sanitizeClass", () => {
  test("keeps only whitelisted safe class names", () => {
    expect(
      sanitizeClass(
        "magic-item__header css-flqhol column table-wrapper unit-profile-table",
      ),
    ).toBe("magic-item__header table-wrapper unit-profile-table");
    expect(sanitizeClass('x" onclick="alert(1)')).toBe("");
  });
});

describe("escapeHtml", () => {
  test("escapes markup characters", () => {
    expect(escapeHtml('<b>"x" & y</b>')).toBe(
      "&lt;b&gt;&quot;x&quot; &amp; y&lt;/b&gt;",
    );
  });
});
