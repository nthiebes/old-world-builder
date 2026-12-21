import { describe, expect, test } from "vitest";
import { getSyncDecision } from "./sync-state";

describe("getSyncDecision", () => {
  test("is in sync when the local state matches the remote revision", () => {
    expect(
      getSyncDecision({
        settings: {
          lastChanged: "2026-12-21T10:00:00.000Z",
          lastSynced: "2026-12-21T10:00:00.000Z",
          syncRevision: "rev-1",
        },
        remoteRevision: "rev-1",
      }),
    ).toBe("in-sync");
  });

  test("uploads when only local changes exist", () => {
    expect(
      getSyncDecision({
        settings: {
          lastChanged: "2026-12-21T11:00:00.000Z",
          lastSynced: "2026-12-21T10:00:00.000Z",
          syncRevision: "rev-1",
        },
        remoteRevision: "rev-1",
      }),
    ).toBe("upload");
  });

  test("uploads even if the local clock is behind the last sync timestamp", () => {
    expect(
      getSyncDecision({
        settings: {
          lastChanged: "2026-12-21T09:00:00.000Z",
          lastSynced: "2026-12-21T10:00:00.000Z",
          syncRevision: "rev-1",
        },
        remoteRevision: "rev-1",
      }),
    ).toBe("upload");
  });

  test("downloads when only remote changes exist", () => {
    expect(
      getSyncDecision({
        settings: {
          lastChanged: "2026-12-21T10:00:00.000Z",
          lastSynced: "2026-12-21T10:00:00.000Z",
          syncRevision: "rev-1",
        },
        remoteRevision: "rev-2",
      }),
    ).toBe("download");
  });

  test("reports a conflict when both sides changed since the last sync", () => {
    expect(
      getSyncDecision({
        settings: {
          lastChanged: "2026-12-21T11:00:00.000Z",
          lastSynced: "2026-12-21T10:00:00.000Z",
          syncRevision: "rev-1",
        },
        remoteRevision: "rev-2",
      }),
    ).toBe("conflict");
  });

  test("downloads on a fresh device with no local changes", () => {
    expect(
      getSyncDecision({
        settings: { lastChanged: null, lastSynced: null },
        remoteRevision: "rev-1",
      }),
    ).toBe("download");
  });

  test("treats legacy lastSynced as the last known remote revision", () => {
    expect(
      getSyncDecision({
        settings: {
          lastChanged: "Mon Dec 21 2026 10:00:00 GMT+0100",
          lastSynced: "Mon Dec 21 2026 10:00:00 GMT+0100",
        },
        remoteRevision: "Mon Dec 21 2026 10:00:00 GMT+0100",
      }),
    ).toBe("in-sync");
  });
});
