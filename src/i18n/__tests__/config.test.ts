import { describe, expect, it } from "vitest";
import {
  dateLocale,
  defaultLocale,
  isLocale,
  localeNames,
  locales,
  matchAcceptLanguage,
  matchLanguageTag,
} from "../config";

describe("i18n locale registration", () => {
  it("offers Hong Kong Traditional Chinese without changing the English default", () => {
    expect(locales).toContain("zh-HK");
    expect(isLocale("zh-HK")).toBe(true);
    expect(localeNames["zh-HK"]).toBe("繁體中文（香港）");
    expect(defaultLocale).toBe("en");
  });

  it("maps supported locales to date locales and otherwise uses en-US", () => {
    expect(dateLocale("en")).toBe("en-US");
    expect(dateLocale("uk")).toBe("uk-UA");
    expect(dateLocale("zh-HK")).toBe("zh-HK");
    expect(dateLocale("zh-Hant")).toBe("zh-HK");
    expect(dateLocale()).toBe("en-US");
    expect(dateLocale("")).toBe("en-US");
    expect(dateLocale("zh-Hans")).toBe("en-US");
    expect(dateLocale("en-GB")).toBe("en-US");
  });
});

describe("matchLanguageTag", () => {
  it.each(["en", "en-US", "uk", "uk-UA"])("keeps existing locale %s working", (tag) => {
    expect(matchLanguageTag(tag)).toBe(tag.split("-")[0]);
  });

  it.each([
    "zh-HK",
    "zh-TW",
    "zh-MO",
    "zh-hant",
    "ZH-HANT-HK",
    "zh-Hant-TW",
    "zh-Hant-MO",
    "zh-Hant-US",
  ])("matches traditional Chinese tag %s to zh-HK", (tag) => {
    expect(matchLanguageTag(tag)).toBe("zh-HK");
  });

  it.each([
    "zh",
    "zh-Hans",
    "zh-Hans-HK",
    "zh-CN",
    "zh-SG",
    "zh-Hans-CN",
    "zh-HK-Hans",
    "zh-CN-x-hk",
  ])("does not mistake generic or simplified Chinese tag %s for zh-HK", (tag) => {
    expect(matchLanguageTag(tag)).toBeNull();
  });

  it("does not match unsupported, empty or absent tags", () => {
    expect(matchLanguageTag("de-DE")).toBeNull();
    expect(matchLanguageTag("")).toBeNull();
    expect(matchLanguageTag(null)).toBeNull();
    expect(matchLanguageTag(undefined)).toBeNull();
  });
});

describe("matchAcceptLanguage", () => {
  it.each(["zh-HK", "zh-TW", "zh-MO", "zh-Hant", "zh-Hant-TW", "zh-Hant-MO"])(
    "uses the shared traditional Chinese matching for browser tag %s",
    (tag) => {
      expect(matchAcceptLanguage(tag)).toBe("zh-HK");
    },
  );

  it.each(["zh-Hans", "zh-CN", "zh-Hans-HK"])("does not match simplified Chinese %s", (tag) => {
    expect(matchAcceptLanguage(tag)).toBeNull();
  });

  it("honours q weights across language variants", () => {
    expect(matchAcceptLanguage("uk;q=0.5, zh-TW;q=0.9, en;q=0.8")).toBe("zh-HK");
    expect(matchAcceptLanguage("zh-HK;q=0.5, en-GB;q=0.8")).toBe("en");
  });

  it("never selects a q=0 traditional Chinese preference", () => {
    expect(matchAcceptLanguage("zh-HK;q=0, en;q=0.8")).toBe("en");
    expect(matchAcceptLanguage("zh-HK;Q=0")).toBeNull();
    expect(matchAcceptLanguage("zh-Hant;q=0")).toBeNull();
    expect(matchAcceptLanguage("zh-TW;q=0, zh-CN;q=1")).toBeNull();
  });

  it("returns null when there is no supported preference", () => {
    expect(matchAcceptLanguage(undefined)).toBeNull();
    expect(matchAcceptLanguage("de, zh-CN")).toBeNull();
  });
});
