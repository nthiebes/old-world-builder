import { expect, test, describe } from "vitest";
import { getFactionIcon } from "./faction-icons";

describe("getFactionIcon", () => {
  test("Returns the fantasy icon by default", () => {
    expect(getFactionIcon("empire-of-man")).toBe(
      `${import.meta.env.BASE_URL}fantasy-icons/empire-of-man.webp`,
    );
  });

  test("Returns the classic OWB icon", () => {
    expect(getFactionIcon("skaven", "owb")).toBe(
      `${import.meta.env.BASE_URL}army-icons/skaven.svg`,
    );
  });

  test("Returns the community icon", () => {
    expect(getFactionIcon("skaven", "community")).toBe(
      `${import.meta.env.BASE_URL}community-icons/skaven.png`,
    );
  });

  test("Falls back to the fantasy icon for an unknown style", () => {
    expect(getFactionIcon("skaven", "unknown")).toBe(
      `${import.meta.env.BASE_URL}fantasy-icons/skaven.webp`,
    );
  });
});
