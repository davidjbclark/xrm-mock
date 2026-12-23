import ts from "typescript";
import { readFileSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import process from "node:process";
import console from "node:console";

function additions(actual, baseline) {
    const remaining = { ...baseline };
    return actual.filter(key => {
        if (remaining[key] > 0) { remaining[key]--; return false; }
        return true;
    });
}

if (process.argv.includes("--self-test")) {
    if (additions(["a", "a", "b"], { a: 1, b: 1 }).join() !== "a" || additions([], { a: 1 }).length) process.exit(1);
    console.log("Strict baseline comparison passed");
} else {
    const config = ts.getParsedCommandLineOfConfigFile("tsconfig.test.json", { strict: true, noEmit: true }, ts.sys);
    if (!config) throw new Error("Could not load tsconfig.test.json");
    const diagnostics = [...config.errors, ...ts.getPreEmitDiagnostics(ts.createProgram(config.fileNames, config.options))];
    const keys = diagnostics.map(diagnostic => JSON.stringify([
        diagnostic.file ? relative(process.cwd(), diagnostic.file.fileName).replaceAll("\\", "/") : "",
        diagnostic.code,
        ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
    ])).sort();
    const baselinePath = "scripts/strict-baseline.json";
    if (process.argv.includes("--update")) {
        const counts = {};
        for (const key of keys) counts[key] = (counts[key] || 0) + 1;
        writeFileSync(baselinePath, JSON.stringify(counts, null, 2) + "\n");
        console.log(`Recorded ${keys.length} strict diagnostics`);
    } else {
        const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
        const newErrors = additions(keys, baseline);
        if (newErrors.length) {
            console.error(`Found ${newErrors.length} new strict diagnostics:\n${newErrors.join("\n")}`);
            process.exitCode = 1;
        } else console.log(`Strict baseline passed (${keys.length} existing diagnostics)`);
    }
}
