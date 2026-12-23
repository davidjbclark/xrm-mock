import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

describe("type and style gates", () => {
    it("rejects definite assignment and non-relative source imports", () => {
        const result = spawnSync(process.execPath, ["node_modules/eslint/bin/eslint.js", "--stdin", "--stdin-filename", "src/example.ts"], {
            input: 'import { value } from "some-package";\nexport class Example { public field!: string; }\nexport { value };', encoding: "utf8",
        });
        expect(result.status).toBe(1);
        expect(result.stdout).toContain("no-restricted-syntax");
        expect(result.stdout).toContain("no-restricted-imports");
    });

    it("enables compiler checks for source and tests", () => {
        const config = JSON.parse(readFileSync("tsconfig.json", "utf8"));
        expect(config.compilerOptions).toEqual(expect.objectContaining({ noImplicitThis: true, strictBindCallApply: true, noFallthroughCasesInSwitch: true, noImplicitReturns: true }));
    });

    it("rejects new strict diagnostics while permitting resolved diagnostics", () => {
        const result = spawnSync(process.execPath, ["scripts/check-strict.mjs", "--self-test"], { encoding: "utf8" });
        expect(result.status).toBe(0);
        expect(result.stdout).toContain("Strict baseline comparison passed");
    });
});
