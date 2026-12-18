# TypeScript style

- Follow [ESLint](../eslint.config.mjs) and the [ES5 target](../tsconfig.json). Use relative imports, double quotes and semicolons. Match local indentation, which varies between two and four spaces.
- In `*.mock.ts`, use PascalCase types like [NumberAttributeMock and INumberAttributeComponents](../src/xrm-mock/attributes/numberattribute/numberattribute.mock.ts). Use camelCase for methods and locals, explicit visibility and typed returns. Preserve Xrm member names.
- Implement the relevant `Xrm.*` interface from `@types/xrm`. Preserve overloads and optional arguments. Derive types with `Parameters` or `ReturnType` where signatures vary across supported typings.
- In [Jest tests](../test/data/refresh.test.ts), import from `src`, group by API with `describe` and name the outcome in `it`. When using global `Xrm`, call `XrmMockGenerator.initialise()` in `beforeEach` and run tests sequentially. Await async work.
