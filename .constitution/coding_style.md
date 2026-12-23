# TypeScript style

- Follow [ESLint](../eslint.config.mjs) and the [ES5 target](../tsconfig.json). Use double quotes and semicolons, and match local indentation.
- In `*.mock.ts`, use PascalCase types, camelCase methods and locals, explicit visibility and typed returns. Preserve Xrm member names.
- Implement the relevant `Xrm.*` interface from `@types/xrm`. Preserve overloads and optional arguments. Derive types with `Parameters` or `ReturnType` where signatures vary across supported typings.
- In [Jest tests](../test/data/refresh.test.ts), import from `src`, group by API with `describe` and name the outcome in `it`. When using global `Xrm`, call `XrmMockGenerator.initialise()` in `beforeEach` and run tests sequentially. Await async work.
