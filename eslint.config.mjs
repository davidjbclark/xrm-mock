import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(js.configs.recommended, {
    files: ["src/**/*.ts", "test/**/*.ts"],
    extends: [tseslint.configs.recommended],
    rules: {
        // Mock methods mirror the Client API even when a parameter isn't used.
        "@typescript-eslint/no-unused-vars": ["error", { args: "none" }],
        "@typescript-eslint/no-explicit-any": "off",
        "@typescript-eslint/no-empty-object-type": ["error", { allowInterfaces: "with-single-extends" }],
        "no-restricted-syntax": ["error", { selector: "PropertyDefinition[definite=true], VariableDeclarator[definite=true]", message: "Initialize the value or model its absence." }],
    },
}, {
    files: ["src/**/*.ts"],
    rules: {
        "no-restricted-imports": ["error", { patterns: [{ regex: "^(?!\\.{1,2}/)", message: "Use a relative import." }] }],
    },
});
