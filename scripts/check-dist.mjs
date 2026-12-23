import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import process from "node:process";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

function files(directory) {
    if (!existsSync(directory)) return [];
    return readdirSync(directory, { withFileTypes: true }).flatMap(entry =>
        entry.isDirectory() ? files(join(directory, entry.name)).map(file => `${entry.name}/${file}`) : [entry.name]).sort();
}

export function compareDirectories(expected, actual) {
    const expectedFiles = files(expected);
    const actualFiles = files(actual);
    const errors = [];
    for (const file of expectedFiles) {
        if (!actualFiles.includes(file)) errors.push(`Missing: ${file}`);
        else if (!readFileSync(join(expected, file)).equals(readFileSync(join(actual, file)))) {
            errors.push(`Outdated: ${file}`);
        }
    }
    for (const file of actualFiles) {
        if (!expectedFiles.includes(file)) errors.push(`Extra: ${file}`);
    }
    if (errors.length) throw new Error(errors.join("\n"));
}

function checkDistribution() {
    const root = process.cwd();
    const temporary = mkdtempSync(join(tmpdir(), "xrm-mock-dist-"));
    try {
        const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
        if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, "\n"));
        const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
        const emit = options => {
            const program = ts.createProgram(parsed.fileNames, options);
            // Preserve normal output paths in maps, but write every output into an empty tree.
            const result = program.emit(undefined, (file, content) => {
                const destination = join(temporary, relative(root, resolve(file)));
                mkdirSync(dirname(destination), { recursive: true });
                writeFileSync(destination, content);
            });
            const diagnostics = [...parsed.errors, ...ts.getPreEmitDiagnostics(program), ...result.diagnostics];
            if (diagnostics.length || result.emitSkipped) {
                throw new Error(diagnostics.map(d => ts.flattenDiagnosticMessageText(d.messageText, "\n")).join("\n"));
            }
        };
        emit(parsed.options);
        emit({ ...parsed.options, module: ts.ModuleKind.AMD, outFile: resolve("build/index.js") });
        execFileSync(process.execPath, ["scripts/reference-xrm.mjs", join(temporary, "dist")]);
        compareDirectories(join(temporary, "dist"), "dist");
        compareDirectories(join(temporary, "build"), "build");
        const expected = files(join(temporary, "dist")).map(file => `dist/${file}`).sort();
        const tracked = execFileSync("git", ["ls-files", "-z", "--", "dist"], { encoding: "utf8" })
            .split("\0").filter(Boolean).sort();
        if (JSON.stringify(expected) !== JSON.stringify(tracked)) {
            throw new Error("Tracked dist file list differs from a clean build; add new outputs and remove stale outputs.");
        }
        execFileSync("git", ["diff", "--exit-code", "--", "dist"], { stdio: "inherit" });
    } finally {
        rmSync(temporary, { recursive: true, force: true });
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) checkDistribution();
