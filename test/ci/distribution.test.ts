import { readFileSync } from "node:fs";
import { resolve } from "node:path";

describe("npm distribution", () => {
    it("makes mapped TypeScript available without the checkout", () => {
        const map = JSON.parse(readFileSync("dist/index.js.map", "utf8"));
        expect(map.sourcesContent).toEqual(map.sources.map((source: string) =>
            readFileSync(resolve("dist", source), "utf8")));
    });

    it("provides a complete distribution check in CI", () => {
        const manifest = JSON.parse(readFileSync("package.json", "utf8"));
        expect(manifest.scripts["check:dist"]).toBe("node scripts/check-dist.mjs");
        expect(readFileSync(".github/workflows/ci.yml", "utf8")).toContain("run: npm run check:dist");
    });
});
