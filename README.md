# xrm-mock

[![CI](https://github.com/davidjbclark/xrm-mock/actions/workflows/ci.yml/badge.svg)](https://github.com/davidjbclark/xrm-mock/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/xrm-mock.svg)](https://www.npmjs.com/package/xrm-mock)
[![npm downloads](https://img.shields.io/npm/dm/xrm-mock.svg)](https://www.npmjs.com/package/xrm-mock)

Unit test JavaScript and TypeScript client scripts for Dynamics 365 and Power Apps model-driven apps without connecting to Dataverse. Seed a form with attributes and controls, run your event handler, and check what changed.

`xrm-mock` implements parts of the [model-driven app Client API](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference). It has no runtime dependencies and works with test runners such as Jest and Vitest.

## Install

```sh
npm install --save-dev xrm-mock @types/xrm
```

The package includes declarations for the mocks. [@types/xrm](https://www.npmjs.com/package/@types/xrm) supplies the platform types. JavaScript projects can install just `xrm-mock`.

## Test a form event

Suppose an account needs a phone number while it is on credit hold. Register `onLoad` on the form and enable **Pass execution context as first parameter**. The handler uses [getFormContext()](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/clientapi-form-context) and subscribes to changes on the credit hold field.

**src/account.ts**

```ts
export function onLoad(context: Xrm.Events.EventContext) {
  const form = context.getFormContext();
  const creditHold = form.getAttribute<Xrm.Attributes.BooleanAttribute>("creditonhold");
  const phone = form.getAttribute("telephone1");
  if (!creditHold || !phone) return;

  const updatePhoneRequirement = () => {
    phone.setRequiredLevel(creditHold.getValue() ? "required" : "none");
  };

  creditHold.addOnChange(updatePhoneRequirement);
  updatePhoneRequirement();
}
```

**test/account.test.ts**

```ts
import { XrmMockGenerator } from "xrm-mock";
import { onLoad } from "../src/account";

beforeEach(() => {
  XrmMockGenerator.initialise();
});

it("requires a phone number until the credit hold is lifted", () => {
  const creditHold = XrmMockGenerator.Attribute.createBoolean("creditonhold", true);
  const phone = XrmMockGenerator.Attribute.createString("telephone1");

  onLoad(XrmMockGenerator.getEventContext());
  expect(phone.getRequiredLevel()).toBe("required");

  creditHold.setValue(false);
  creditHold.fireOnChange();
  expect(phone.getRequiredLevel()).toBe("none");
});
```

The example uses Jest globals. With Vitest, add `import { beforeEach, expect, it } from "vitest";` to the test.

- Call `initialise()` before each test to replace the global `Xrm` and start with a fresh form. Tests that share that global should run sequentially.
- Pass `getEventContext()` to a form handler. For a command that receives the form as its primary control, pass `XrmMockGenerator.getFormContext()` directly.
- Setting a value does not fire the change event. Call `fireOnChange()` to run registered handlers.

## Set up a form

The name-based helpers create a column and its corresponding control. Use the table and column logical names from your app.

```ts
import { XrmMockGenerator } from "xrm-mock";

XrmMockGenerator.initialise();
const { Attribute } = XrmMockGenerator;

Attribute.createString("name", "Contoso");
Attribute.createBoolean("creditonhold", false);
Attribute.createNumber("numberofemployees", 25);
Attribute.createDate("new_reviewdate", new Date(2026, 0, 15));
Attribute.createLookup("primarycontactid", {
  entityType: "contact",
  id: "{00000000-0000-0000-0000-000000000001}",
  name: "Alex Morgan",
});
Attribute.createOptionSet("preferredcontactmethodcode", 2, [
  { text: "Email", value: 2 },
  { text: "Phone", value: 3 },
]);

const form = XrmMockGenerator.getFormContext();
const control = form.getControl<Xrm.Controls.StandardControl>("name");
control.setDisabled(true);
```

For additional options or multiple controls on the same column, pass component objects. See [adding attributes](https://github.com/davidjbclark/xrm-mock/wiki/Adding-Attributes).

## Check navigation calls

Keep the object returned by `initialise()` to access mock-specific call history. Await asynchronous navigation before making assertions.

```ts
import { XrmMockGenerator } from "xrm-mock";

it("records the alert shown to the user", async () => {
  const xrm = XrmMockGenerator.initialise();

  await Xrm.Navigation.openAlertDialog({ text: "Account is on hold" });

  expect(xrm.Navigation.alertDialogCalls[0].alertStrings.text).toBe("Account is on hold");
});
```

## Stub Web API requests

Record operations and `Xrm.WebApi.online.execute` throw until you supply a response. Stub the methods your handler uses. This Jest example exercises a function that reads the account name.

```ts
import { XrmMockGenerator } from "xrm-mock";

async function getAccountName(id: string) {
  const account = await Xrm.WebApi.retrieveRecord("account", id, "?$select=name");
  return account.name;
}

it("retrieves only the account name", async () => {
  XrmMockGenerator.initialise();
  const retrieve = jest.spyOn(Xrm.WebApi, "retrieveRecord")
    .mockResolvedValue({ name: "Contoso" });

  await expect(getAccountName("account-id")).resolves.toBe("Contoso");
  expect(retrieve).toHaveBeenCalledWith("account", "account-id", "?$select=name");
});
```

In Vitest, import `vi` and use `vi.spyOn` in place of `jest.spyOn`. The [Web API guide](https://github.com/davidjbclark/xrm-mock/wiki/Web-API) includes more stubbing examples.

## Compatibility and scope

- Existing scripts using `Xrm.Page` still work. The legacy page and the form context share the same data and UI. New scripts should use the execution context.
- CommonJS consumers can continue using `const { XrmMockGenerator } = require("xrm-mock");`. The AMD bundle remains available at `build/index.js`.
- The mock supports selected Client API behaviour. Some methods, including `formContext.data.save()` and `refresh()`, still require stubs. Use a live environment to verify event registration, server behaviour and the rendered UI.

## Contribute

Use Node.js 22.13+ on the 22.x line, 24.x or 26.x and run `npm ci` in the repository.

| Command | Purpose |
| --- | --- |
| `npm run build` | Build CommonJS and AMD output, lint, check consumer types and run tests with coverage |
| `npm run test-no-cover` | Run the Jest suite without coverage |
| `npm test` | Run Jest with coverage |
| `npm run lint` | Check sources, tests and build scripts with ESLint |
| `npm run tsc` | Regenerate the tracked CommonJS files and declarations in `dist` |
| `npm run test:types` | Type-check a strict TypeScript consumer against the built package |

Include regenerated `dist` files when changing the library. CI also installs the npm tarball in separate projects with older and current Xrm typings. Please include a minimal reproduction and your TypeScript and `@types/xrm` versions when [reporting issues](https://github.com/davidjbclark/xrm-mock/issues).

[MIT license](LICENSE)
