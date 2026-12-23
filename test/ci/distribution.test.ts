import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

describe("npm distribution", () => {
    it("makes mapped TypeScript available without the checkout", () => {
        const map = JSON.parse(readFileSync("dist/index.js.map", "utf8"));
        expect(map.sourcesContent).toEqual(map.sources.map((source: string) =>
            readFileSync(resolve("dist", source), "utf8")));
    });

    it("keeps embedded sources identical across Windows and Linux checkouts", () => {
        const map = JSON.parse(readFileSync("dist/index.js.map", "utf8"));
        expect(map.sourcesContent[0]).not.toContain("\r\n");
    });

    it("provides a complete distribution check in CI", () => {
        const manifest = JSON.parse(readFileSync("package.json", "utf8"));
        expect(manifest.scripts["check:dist"]).toBe("node scripts/check-dist.mjs");
        expect(readFileSync(".github/workflows/ci.yml", "utf8")).toContain("run: npm run check:dist");
    });

    it.each(["extra", "missing", "outdated", "identical"])("checks %s files against the empty-directory build", kind => {
        const temporary = mkdtempSync(join(tmpdir(), "xrm-mock-check-test-"));
        try {
            const expected = join(temporary, "expected");
            const actual = join(temporary, "actual");
            mkdirSync(join(expected, "nested"), { recursive: true });
            mkdirSync(join(actual, "nested"), { recursive: true });
            writeFileSync(join(expected, "nested/index.js"), "fresh output\n");
            if (kind !== "missing") writeFileSync(join(actual, "nested/index.js"),
                kind === "outdated" ? "outdated output\n" : "fresh output\n");
            if (kind === "extra") writeFileSync(join(actual, "deleted-source.js"), "stale output\n");
            const script = `import { compareDirectories } from ${JSON.stringify(pathToFileURL(resolve("scripts/check-dist.mjs")).href)};
                compareDirectories(${JSON.stringify(expected)}, ${JSON.stringify(actual)});`;
            const result = spawnSync(process.execPath, ["--input-type=module", "-e", script], { encoding: "utf8" });
            expect(result.error).toBeUndefined();
            if (kind === "identical") expect(result.status).toBe(0);
            else {
                expect(result.status).toBe(1);
                expect(result.stderr).toContain(`${kind[0].toUpperCase()}${kind.slice(1)}:`);
            }
        } finally {
            rmSync(temporary, { recursive: true, force: true });
        }
    });

    it("validates every map and loads both module formats", () => {
        expect(execFileSync(process.execPath, ["scripts/check-package.mjs", "."], { encoding: "utf8" }))
            .toContain("embedded maps, CommonJS, deep imports and AMD");
    });
});
