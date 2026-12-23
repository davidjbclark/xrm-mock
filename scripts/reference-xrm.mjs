import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

// Since TypeScript 5.5, declaration emit no longer adds inferred type references.
// Keep deep imports working in projects with an explicit compilerOptions.types list.
const directory = process.argv[2] || "dist";
for (const file of readdirSync(directory, { recursive: true })) {
    if (!file.endsWith(".d.ts")) continue;
    const path = join(directory, file);
    const source = readFileSync(path, "utf8");
    if (/\bXrm(?:Enum)?\./.test(source) && !source.includes('reference types="xrm"')) {
        writeFileSync(path, '/// <reference types="xrm" />\n' + source);
    }
}
