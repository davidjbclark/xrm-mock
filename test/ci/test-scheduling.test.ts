import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import * as ts from "typescript";

interface Step {
    run?: string;
    if?: string;
}

interface Workflow {
    jobs: { build: { steps: Step[]; strategy: { matrix: { include: { node: number }[] } } } };
}

const yaml = createRequire(__filename)("js-yaml") as { safeLoad(text: string): Workflow };
const workflow = yaml.safeLoad(readFileSync(".github/workflows/ci.yml", "utf8"));
const manifest = JSON.parse(readFileSync("package.json", "utf8")) as { scripts: Record<string, string> };

// Resolve the npm script graph so moving a duplicated check into another script still fails.
function expand(command: string): string[] {
    return command.split(" && ").flatMap(part => {
        const script = /^npm (?:run ([\w:-]+)|(test))(?: -- (.*))?$/.exec(part);
        return script ? expand(manifest.scripts[script[1] ?? script[2]] + (script[3] ? ` ${script[3]}` : "")) : [part];
    });
}

function commands(node: number): string[] {
    return workflow.jobs.build.steps.filter(step => {
        if (!step.run) return false;
        if (!step.if) return true;
        const condition = /^matrix.node (==|!=) (\d+)$/.exec(step.if);
        if (!condition) throw new Error(`Unrecognised command condition: ${step.if}`);
        return condition[1] === "==" ? node === Number(condition[2]) : node !== Number(condition[2]);
    }).flatMap(step => expand(step.run!));
}

describe("CI test scheduling", () => {
    const nodes = workflow.jobs.build.strategy.matrix.include.map(entry => entry.node);

    it("collects coverage and lints once on Node 24", () => {
        expect(nodes).toEqual([22, 24, 26]);
        const coverageNodes = nodes.flatMap(node => commands(node)
            .filter(command => /^jest .*--coverage\b/.test(command)).map(() => node));
        const lintNodes = nodes.flatMap(node => commands(node)
            .filter(command => command.startsWith("eslint ")).map(() => node));
        expect(coverageNodes).toEqual([24]);
        expect(lintNodes).toEqual([24]);
    });

    it.each([22, 24, 26])("runs the complete functional suite once on Node %s", node => {
        const tests = commands(node).filter(command => command.startsWith("jest "));
        expect(tests).toHaveLength(1);
        expect(tests[0]).not.toMatch(/--(?:testPath|testName|runTestsByPath|onlyChanged|changedSince)| -t\b/);
        expect(commands(node)).toEqual(expect.arrayContaining([
            "tsc", "tsc --outFile ./build/index.js --module amd", "tsc -p tsconfig.test.json",
            "tsc -p test/consumer", "node scripts/check-dist.mjs",
        ]));
    });

    it("shuffles one complete suite with a fixed seed", () => {
        const shuffled = nodes.flatMap(node => commands(node).filter(command => command.includes("--randomize")));
        expect(shuffled).toHaveLength(1);
        expect(shuffled[0]).toContain("--seed=31");
    });

    it("keeps the full local build with coverage and lint", () => {
        const local = expand("npm run build");
        expect(local.filter(command => command.startsWith("eslint "))).toHaveLength(1);
        expect(local.filter(command => /^jest .*--coverage\b/.test(command))).toHaveLength(1);
    });
});

describe("VS Code focused test debugging", () => {
    it("runs the active file once with the Jest cache and without a source prebuild", () => {
        const parsed = ts.parseConfigFileTextToJson(".vscode/launch.json", readFileSync(".vscode/launch.json", "utf8"));
        expect(parsed.error).toBeUndefined();
        const debug = parsed.config.configurations.find((config: { name: string }) => config.name === "Debug Tests");
        expect(debug.args).toEqual(expect.arrayContaining(["--runTestsByPath", "${file}"]));
        expect(debug.args.filter((arg: string) => arg === "--runInBand" || arg === "-i")).toHaveLength(1);
        expect(debug.args).not.toEqual(expect.arrayContaining(["--no-cache"]));
        expect(debug.preLaunchTask).toBeUndefined();
    });
});
