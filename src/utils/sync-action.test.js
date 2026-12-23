import { describe, expect, test } from "vitest";

import { getSyncAction } from "./sync-action";

const T1 = "2026-12-23T10:00:00.000Z";
const T2 = "2026-12-23T11:00:00.000Z";
const T3 = "2026-12-23T12:00:00.000Z";

describe("getSyncAction", () => {
  test.each([
    ["nothing changed", T1, T1, T1, "none"],
    ["only local changes", T2, T1, T1, "upload"],
    ["only remote changes", T1, T1, T2, "download"],
    ["both changed, local is newer", T3, T1, T2, "conflict"],
    ["both changed, remote is newer", T2, T1, T3, "conflict"],
    ["local change with a clock that is behind", T1, T2, T2, "upload"],
    ["remote change with a clock that is behind", T2, T2, T1, "download"],
    ["same timestamp, but lastSynced is missing", T1, null, T1, "none"],
  ])("%s", (_, lastChanged, lastSynced, remoteLastChanged, expected) => {
    expect(
      getSyncAction({
        lastChanged,
        lastSynced,
        remoteLastChanged,
        hasLocalLists: true,
      }),
    ).toBe(expected);
  });

  test("first sync of an empty device downloads", () => {
    expect(getSyncAction({ remoteLastChanged: T1, hasLocalLists: false })).toBe(
      "download",
    );
  });

  test("first sync of a device with lists is a conflict", () => {
    expect(getSyncAction({ remoteLastChanged: T1, hasLocalLists: true })).toBe(
      "conflict",
    );
  });

  test("reads the timestamp format of older versions", () => {
    expect(
      getSyncAction({
        lastChanged: new Date(T1).toString(),
        lastSynced: new Date(T1).toString(),
        remoteLastChanged: T1,
      }),
    ).toBe("none");
  });
});
