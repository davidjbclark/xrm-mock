import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import process from "node:process";

const root = resolve(process.argv[2]);
let maps = 0;
for (const directory of ["dist", "build"]) {
    for (const file of readdirSync(join(root, directory), { recursive: true })) {
        if (!file.endsWith(".map")) continue;
        const map = JSON.parse(readFileSync(join(root, directory, file), "utf8"));
        assert.equal(map.sourcesContent?.length, map.sources.length, `${file}: missing sourcesContent`);
        map.sources.forEach((source, index) => {
            assert.equal(typeof map.sourcesContent[index], "string", `${file}: unavailable ${source}`);
            assert.ok(map.sourcesContent[index].length > 0, `${file}: empty ${source}`);
        });
        maps++;
    }
}
assert.ok(maps > 0, "Expected source maps");
const require = createRequire(join(root, "package.json"));
const commonjs = require(root);
assert.equal(typeof commonjs.XrmMockGenerator.initialise, "function");
assert.equal(typeof require(join(root, "dist/xrm-mock/attributes/lookupattribute/lookupattribute.mock.js"))
    .LookupAttributeMock, "function");

const definitions = new Map();
runInNewContext(readFileSync(join(root, "build/index.js"), "utf8"), {
    window: {},
    define: (name, dependencies, factory) => definitions.set(name, { dependencies, factory }),
});
const modules = new Map();
function load(name) {
    if (modules.has(name)) return modules.get(name);
    const definition = definitions.get(name);
    assert.ok(definition, `Missing AMD module: ${name}`);
    const exports = {};
    modules.set(name, exports);
    definition.factory(...definition.dependencies.map(dependency =>
        dependency === "require" ? load : dependency === "exports" ? exports : load(dependency)));
    return exports;
}
const amd = load("xrm-mock");
assert.equal(typeof amd.XrmMockGenerator.initialise, "function");
assert.ok(amd.XrmMockGenerator.initialise().Page);
process.stdout.write(`Verified ${maps} embedded maps, CommonJS, deep imports and AMD.\n`);
