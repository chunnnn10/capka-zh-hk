import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/app.webmanifest/route";
import manifest from "../../../public/manifest.json";
import { matchAcceptLanguage } from "../config";

describe("localized app shell", () => {
  it("keeps file associations and the app ID when localizing the install prompt", async () => {
    const response = GET(new Request("https://example.org/app.webmanifest?lang=zh-HK"));
    const data = await response.json();
    expect(data).toEqual({ ...manifest, lang: "zh-HK", description: expect.stringContaining("伺服器") });
  });

  const page = readFileSync("public/offline.html", "utf8");
  const script = page.split("<script>")[1].split("</script>")[0];
  it.each(["zh-HK", "zh-Hant-TW", "zh-MO", "zh-Hans-HK", "zh-CN", "uk-UA", "en-US"])(
    "uses the same browser language when offline: %s", (tag) => {
      const retry = { textContent: "", addEventListener() {} };
      const document = { documentElement: { lang: "" }, title: "", getElementById: (id: string) => id === "retry" ? retry : {} };
      runInNewContext(script, {
        navigator: { languages: [tag, "en"], onLine: false }, document,
        window: { addEventListener() {} }, setInterval() {},
      });
      expect(document.documentElement.lang).toBe(matchAcceptLanguage(`${tag}, en`));
      if (document.documentElement.lang === "zh-HK") {
        expect(document.title).toContain("你已離線");
        expect(retry.textContent).toBe("重試");
      }
    },
  );
});
