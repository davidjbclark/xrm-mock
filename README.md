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

it("requires a phone number until the credit hold is lifted", async () => {
  const form = XrmMockGenerator.getFormContext();
  const creditHold = XrmMockGenerator.Attribute.createBoolean("creditonhold", true);
  const phone = XrmMockGenerator.Attribute.createString("telephone1");

  form.ui.addOnLoad(onLoad);
  await form.fireOnLoad();
  expect(phone.getRequiredLevel()).toBe("required");

  creditHold.setValue(false);
  creditHold.fireOnChange();
  expect(phone.getRequiredLevel()).toBe("none");
});
```

The example uses Jest globals. With Vitest, add `import { beforeEach, expect, it } from "vitest";` to the test.

- Call `initialise()` before each test to replace the global `Xrm` and start with a fresh form. Tests that share that global should run sequentially.
- Seed the form and register handlers before calling `await form.fireOnLoad()`. This mock helper runs form OnLoad, initial data OnLoad and Loaded in that order. A form handler can register data or Loaded handlers during the same load.
- Form and data OnLoad handlers see `getEventArgs().getDataLoadState()` return `InitialLoad` (1). UI events report the UI as their source and data events report the entity. [Saves and refreshes](#test-async-saves-and-refreshes) raise only the corresponding data load event.
- The helper waits for promises returned in each phase. A thrown error or rejection rejects the load and skips later phases. Each [form OnLoad](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/events/form-onload) handler has a ten-second timeout. Call `event.getEventArgs().disableAsyncTimeout()` before awaiting to opt out for that handler.
- To call a handler directly, pass `XrmMockGenerator.getEventContext()`. For a command that receives the form as its primary control, pass `XrmMockGenerator.getFormContext()` directly.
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
const channels = Attribute.createMultiSelectOptionSet("new_channels", [2, 0], [
  { text: "Post", value: 0 },
  { text: "Email", value: 2 },
  { text: "Phone", value: 3 },
]);
channels.getText(); // ["Email", "Post"]
channels.setValue([3]);
channels.getSelectedOption(); // [{ text: "Phone", value: 3 }]
channels.getInitialValue(); // [2, 0]

const form = XrmMockGenerator.getFormContext();
const control = form.getControl<Xrm.Controls.StandardControl>("name");
if (control) control.setDisabled(true);
```

Named and indexed `form.getAttribute()` and `form.getControl()` lookups return `null` when the item is missing, as on `Xrm.Page`. Their concrete mock declarations now include `null`: strict TypeScript callers upgrading from 3.19 or earlier must guard these results before using them. No-argument and predicate lookups still return arrays, and runtime lookup behavior is unchanged.

Use `setValue(null)` to clear a single choice or `setValue([])` to clear a multi-select column. With no selection, [getText()](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/attributes/gettext) returns `null` at runtime even though the Xrm typings omit it. A multi-select column returns options in the order you selected them and keeps its initial values across saves and refreshes.

For additional options or multiple controls on the same column, pass component objects. See [adding attributes](https://github.com/davidjbclark/xrm-mock/wiki/Adding-Attributes).

## Check form notifications

After running a handler, use `XrmMockGenerator.getFormNotifications()` to read the active form notifications in display order, newest first. Each call returns a fresh snapshot. Clearing a notification removes it from the next snapshot.

```ts
XrmMockGenerator.initialise();
const ui = XrmMockGenerator.getFormContext().ui;
ui.setFormNotification("Enter a phone number", "WARNING", "phone");
ui.setFormNotification("Enter an email address", "ERROR", "email");
expect(XrmMockGenerator.getFormNotifications()).toEqual([
  { message: "Enter an email address", level: "ERROR", uniqueId: "email" },
  { message: "Enter a phone number", level: "WARNING", uniqueId: "phone" },
]);
ui.clearFormNotification("email");
ui.clearFormNotification("phone");
expect(XrmMockGenerator.getFormNotifications()).toEqual([]);
```

## Choose dialog answers and check navigation

Keep the object returned by `initialise()` to configure responses and read call history. Your application code can continue to use the global `Xrm`. Await the call before checking its history.

```ts
import { XrmMockGenerator } from "xrm-mock";

it("keeps the form open when the user cancels", async () => {
  const { Navigation } = XrmMockGenerator.initialise();
  Navigation.responses.openConfirmDialog.resolvesOnce({ confirmed: false });

  const answer = await Xrm.Navigation.openConfirmDialog({ text: "Open contact?" });
  if (answer.confirmed) await Xrm.Navigation.openForm({ entityName: "contact" });

  expect(Navigation.confirmDialogCalls[0].confirmStrings.text).toBe("Open contact?");
  expect(Navigation.formCalls).toHaveLength(0);
});
```

`Navigation.responses` covers `openAlertDialog`, `openConfirmDialog`, `openErrorDialog`, `openForm` and `navigateTo`. Confirmations default to `{ confirmed: true }`.

Unconfigured `openForm` and `navigateTo` calls no longer return the placeholder string
`"Return value not implemented!"`. Main forms and inline navigation complete with
`undefined`, as do ordinary dialogs and `openErrorDialog`. Quick-create `openForm`
and create-mode entity-record dialogs return `{ savedEntityReference: [] }`:
no record is created or saved. Configure `Navigation.responses.openForm` or
`Navigation.responses.navigateTo` with saved references to simulate a successful
save. Generative-page dialogs default to `{ returnValue: undefined }` and accept
configured page outputs. Await these promises before inspecting their call history,
including failed calls. The mock deterministically completes main-form `openForm`
promises; the real client's success callback only fires after a quick-create save.

The form UI has an empty `navigation.items` collection by default. Pass an
`Xrm.Controls.Navigation` object in `initialise({ ui: { navigation } })` to seed
items; its identity and item behavior are preserved. The UI fixture also accepts
`viewPortHeight`, `viewPortWidth` (both default to zero), and an optional `formType`
override. Otherwise `getFormType()` uses the flagged current form or the only form,
then `Undefined` (0). `formSelector.getCurrentItem()` returns null for zero or one
form, and for multiple forms without a flagged current item. Guard that result:
upstream Xrm declarations omit the documented null case. Form visibility remains
independent of selection.

For assertions, cast `XrmMockGenerator.getFormContext().ui` to the exported `UiMock`.
`closeCalls` counts `close()` calls, `refreshRibbonCalls` records each optional
boolean exactly as supplied, and `formEntityName` exposes the last label passed to
`setFormEntityName`. Each `FormItemMock` has a `navigateCalls` counter. These commands
record intent without navigating, saving or changing selection. A fresh
initialisation has independent UI state and history.

For all response helpers in this guide, `resolvesOnce(value)` and `rejectsOnce(error)` queue outcomes in order. After the queue empties, `resolves(value)` or `rejects(error)` supplies the persistent outcome. Call `reset()` on a response to clear it. Calling `initialise()` starts a fresh form with new responses and call histories.

## Inspect column privileges and control event data

Bound columns return their owning `formContext.data.entity` from `getParent()`,
including after another form is initialised. Seed `userPrivilege` on attribute
components with independent `canCreate`, `canRead` and `canUpdate` booleans; all
three default to `true`. These are fixtures for inspecting privileges and do not
enforce access to the in-memory value.

Seed a standard control's `outputs` dictionary on its components, or update its
public `outputs` field. `getOutputs()` returns the current dictionary, defaulting
to an independent empty object. Updating outputs does not fire an event or change
the attribute value; call `fireOnOutputChange()` to run registered handlers.

```ts
const column = XrmMockGenerator.Attribute.createString({
  name: "name",
  userPrivilege: { canCreate: true, canRead: true, canUpdate: false },
}, { name: "nameControl", outputs: { score: { value: 0 } } });
const control = column.controls.get(0);
control.addOnOutputChange(() => console.log(control.getOutputs().score.value));
control.outputs.score.value = 42;
control.fireOnOutputChange();
```

Lookup controls support `firePreSearch()` and `fireOnLookupTagClick()` without a
caller-built context. Generated contexts identify the owning form and control.
A tag click uses the first selected lookup value plus its attribute's `fieldName`,
or accepts an explicit `Xrm.TagValue` as its argument. An empty lookup without an
explicit tag throws a fixture error. `fireOnLookupTagClick()` returns the event
context so tests can inspect `getEventArgs().isDefaultPrevented()`; cancellation
continues through remaining handlers and resets on the next generated click.
Both helpers still accept an existing context and pass that exact object through.
These helpers dispatch in-memory events without opening records or search dialogs.

## Choose lookup results and check progress

Use `Utility.responses.lookupObjects` for the standalone lookup dialog. Supply an array of records for a selection or `[]` for cancellation. An unconfigured lookup also resolves with `[]`. Both successful and failed lookups record their options when the promise settles.

```ts
import { XrmMockGenerator } from "xrm-mock";

it("refreshes the selected contact's grid and closes progress", async () => {
  const { Utility } = XrmMockGenerator.initialise();
  const contact = { entityType: "contact", id: "1", name: "Alex" };
  Utility.responses.lookupObjects.resolvesOnce([contact]);
  Utility.resourceStrings.contacts = { loading: "Loading contact" };

  const [selected] = await Xrm.Utility.lookupObjects({ entityTypes: ["contact"] });
  if (selected) {
    Xrm.Utility.showProgressIndicator(Xrm.Utility.getResourceString("contacts", "loading"));
    try {
      expect(Utility.progressIndicatorMessage).toBe("Loading contact");
      Xrm.Utility.refreshParentGrid(selected);
    } finally {
      Xrm.Utility.closeProgressIndicator();
    }
  }

  expect(Utility.lookupObjectsCalls[0].entityTypes).toEqual(["contact"]);
  expect(Utility.refreshParentGridCalls).toEqual([contact]);
  expect(Utility.progressIndicatorMessage).toBeNull();
});
```

Set `Utility.pageContext` to override the form's record page and `Utility.learningPathAttributeName` to supply the guided help attribute. Store translations by resource name and key in `Utility.resourceStrings`. A missing key returns `null`. An unknown resource throws.

Use `Utility.responses.getEntityMetadata`, `getEntityMainFormDescriptor`, `getAllowedStatusTransitions` and `invokeProcessAction` for metadata and process action fixtures. Each supports `resolves`, `rejects`, `resolvesOnce` and `rejectsOnce`. Use `when` predicates to distinguish tables, requested columns, form IDs, status codes or action parameters:

```typescript
import { EntityMetadataMock, XrmMockGenerator } from "xrm-mock";

it("offers configured status transitions for a known table", async () => {
  const { Utility } = XrmMockGenerator.initialise();
  const account = new EntityMetadataMock({ LogicalName: "account" });
  Utility.responses.getEntityMetadata.when((table, columns) => table === "account" && columns?.[0] === "name")
    .resolves(account);
  Utility.responses.getAllowedStatusTransitions.when((table, code) => table === "account" && code === 0)
    .resolves([1, 2]);

  expect(await Xrm.Utility.getEntityMetadata("account", ["name"])).toBe(account);
  expect(await Xrm.Utility.getAllowedStatusTransitions("account", 0)).toEqual([1, 2]);
  expect(Utility.calls[0]).toEqual({ method: "getEntityMetadata", args: ["account", ["name"]] });
});
```

Predicates receive the original arguments and run at invocation. Rules are tried in registration order; the first matching rule with an outcome wins. Exhausted rules fall through to later rules, then the operation's fallback queue. Outcomes are reserved at invocation, so concurrent requests keep their order. Results and supplied errors settle asynchronously through Xrm promises. `Utility.calls` records these four operations on completion, including failures, preserving argument references and omitted optional arguments. `lookupObjectsCalls` remains the lookup dialog history.

Unconfigured metadata, descriptors, transitions and actions reject with a configuration error. Supply `[]` explicitly for an empty transition set. `response.reset()` clears that operation's rules, queued outcomes and fallback, retaining completed history; reinitialisation creates fresh responses and histories. Fixtures supply results directly, without deriving metadata or executing actions. Action parameters may be omitted on `UtilityMock`, and `invokeProcessAction<T>` retains the upstream generic output contract. Supported `@types/xrm` versions omit the descriptor method: call `Utility.getEntityMainFormDescriptor(table, formId?)` on the concrete mock. Its exported `MainFormDescriptor` follows the documented fields, including `Attributes` and `Sections`.

## Stub Web API requests

Configure `XrmMockGenerator.WebApi` after initialisation. Use the recorded arguments to check the query your handler sent.

```ts
import { XrmMockGenerator } from "xrm-mock";

async function getAccountName(id: string) {
  const account = await Xrm.WebApi.retrieveRecord("account", id, "?$select=name");
  return account.name;
}

it("returns the account name on the second read", async () => {
  XrmMockGenerator.initialise();
  const api = XrmMockGenerator.WebApi;
  api.retrieveRecord("account", "account-id")
    .rejectsOnce({ errorCode: 503, message: "Unavailable" })
    .resolves({ name: "Contoso" });

  await expect(getAccountName("account-id")).rejects.toMatchObject({ errorCode: 503 });
  await expect(getAccountName("account-id")).resolves.toBe("Contoso");
  expect(api.calls).toHaveLength(2);
  expect(api.calls[1]).toEqual({
    method: "retrieveRecord",
    args: ["account", "account-id", "?$select=name"],
  });
});
```

- Configure `createRecord`, `retrieveRecord`, `retrieveMultipleRecords`, `updateRecord` and `deleteRecord` for both online and offline calls. Use `execute` and `executeMultiple` for online actions and batches.
- Root `Xrm.WebApi` record calls use the current client state on each call. Explicit `Xrm.WebApi.online` and `.offline` calls keep using the chosen client when the state changes.
- Supply the leading arguments you care about. The most specific matching rule wins. JSON payloads match by value. For a custom action, pass the original request object or use `api.execute()` to match any request.
- Unmatched requests are recorded and throw synchronously. `api.reset()` clears all Web API rules and calls. Existing Jest, Vitest and Sinon stubs still work.

Seed action response bodies with `ExecuteResponseMock`. It uses the runtime's native Fetch `Response` (available in Node 18+ and modern browsers), without a browser or a runtime package dependency.

```ts
import { ExecuteResponseMock, XrmMockGenerator } from "xrm-mock";

XrmMockGenerator.initialise();
const api = XrmMockGenerator.WebApi;
api.execute().resolvesOnce(new ExecuteResponseMock({ body: '{"name":"Contoso"}' }));
const response = await Xrm.WebApi.online.execute({});
const account = await response.json();
```

`body` accepts native `BodyInit` values, including text, bytes, blobs, forms and readable streams. `json()`, `text()`, `arrayBuffer()`, `bytes()`, `blob()` and `formData()` share native body consumption. Clone before reading if two readers need the body. Malformed or empty JSON rejects; an absent body reads as empty text without becoming consumed. Set a matching content type for encoded forms. `bytes()` also works on runtimes whose native `Response` lacks that method. Response metadata can be seeded independently. A persistent `.resolves(response)` returns that same response each time, so use distinct one-off responses when callers consume multiple bodies. Caller-supplied partial responses still pass through unchanged.

Delete fixtures accept a record reference (`{ entityType, id, name }`) or an existing string fixture. Supported `@types/xrm` versions still declare the result as `string`; widen the result at the call boundary when seeding the documented reference:

```ts
api.deleteRecord("account", "account-id").resolvesOnce({
  entityType: "account", id: "account-id", name: "Contoso",
});
const deleted = await Xrm.WebApi.deleteRecord("account", "account-id") as string | Xrm.LookupValue;
if (typeof deleted !== "string") console.log(deleted.name);
```

The root `isAvailableOffline()` alias uses the same profile as `offline.isAvailableOffline()`, independent of client state. Configure that profile using `WebApiOfflineMock.offlineEntities`. These additive helpers and corrected stub methods are released as a minor version; existing string delete fixtures and Xrm interface signatures remain compatible.

## Test async saves and refreshes

Use `form.data.save()` to wait for [async OnSave handlers](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/events/form-onsave). Access the same data through `XrmMockGenerator.getData()` for mock-specific setup and call history.

```ts
import { XrmMockGenerator } from "xrm-mock";

it("keeps edits after a failed save and reloads the server value", async () => {
  XrmMockGenerator.initialise();
  const form = XrmMockGenerator.getFormContext();
  const data = XrmMockGenerator.getData();
  const name = XrmMockGenerator.Attribute.createString("name", "Original");
  const results: boolean[] = [];
  form.data.entity.addOnPostSave(event => {
    results.push(event.getEventArgs().getIsSaveSuccess());
  });

  name.setValue("Edited");
  data.responses.save.rejectsOnce({ errorCode: 403, message: "Access denied" });
  await expect(form.data.save()).rejects.toMatchObject({ errorCode: 403 });
  expect(form.data.getIsDirty()).toBe(true);
  expect(results).toEqual([false]);

  data.responses.refresh.resolvesOnce({ name: "Updated elsewhere" });
  await form.data.refresh(false);
  expect(name.getValue()).toBe("Updated elsewhere");
  expect(data.refreshCalls).toEqual([false]);
});
```

- Call `preventDefault()` synchronously to cancel. Later handlers run, the save promise rejects and PostSave is skipped. `preventDefaultOnError()` cancels if that handler throws, rejects or times out. The default timeout is ten seconds per handler. Call `disableAsyncTimeout()` on its event arguments before awaiting to opt out.
- `getIsDirty()` compares a field with its initial, last saved or refreshed value. Restoring that value clears the field's dirty flag. A failed save leaves the edits pending.
- `form.data.entity.getDataXml()` shows pending table values without saving. It includes changed `dirty` columns and all `always` columns. It omits `never` columns and non-table values. Cleared columns appear as empty elements.
- After OnSave, `data.save()` checks `data.isValid()`. A validation failure preserves edits and queued server responses, rejects the save and skips PostSave and OnLoad. Fix the error and retry the save.
- Successful saves clear dirty flags and raise data OnLoad with state `Save`. A simulated server failure raises PostSave with error details and rejects the save. `data.saveCalls` records the options for each attempt.
- `refresh(false)` restores committed values. `refresh(true)` saves a dirty form first. Supply field values to `responses.refresh` to simulate changes made elsewhere. Each supplied value that differs from the current field value triggers OnChange once, followed by one data OnLoad with state `Refresh` for the whole form.
- Legacy `form.data.entity.save()` retains its synchronous behavior. Use `form.data.save()` for async handlers.

### Check form validation

Use `attribute.isValid()` for one column and `form.data.entity.isValid()` for all table columns. `form.data.isValid()` also checks non-table attributes in `form.data.attributes`.

- `attribute.setIsValid(false, "Name already in use")` blocks saving and includes the message in the rejection. Call `attribute.setIsValid(true)` to clear that error.
- An empty required column blocks saving unless all its bound controls are hidden or disabled. Zero and `false` count as values.
- Validation checks numeric bounds and text length even for values supplied when creating a column. Calling `setValue` with an out-of-range number or overlong text still throws immediately.
- `control.setNotification(message, id)` and `control.addNotification(...)` with level `ERROR` block saving until you clear each error with `control.clearNotification(id)`. A `RECOMMENDATION` allows saving.
- Legacy `form.data.entity.save()` checks the owning form, including non-table attributes. An invalid save returns synchronously without firing PostSave.

## Test tab state and visibility

`tab.setDisplayState("collapsed")` and `tab.setDisplayState("expanded")` raise TabStateChange after the state changes. Assigning the current state again does not dispatch. Handlers run in registration order with the tab as the event source and its original form as the form context, including after another `initialise()` call.

Tabs returned by `XrmMockGenerator.Tab.createTab()` also expose `getContentType()` and `setContentType("singleComponent")`. The default content mode is `cardSections`; changing content mode leaves display state unchanged. These methods and the tab event source are supported at runtime even though current `@types/xrm` declarations omit them.

A tab with sections is hidden when all its sections are hidden. `tab.setVisible(false)` hides it independently of section flags. Showing a previously hidden bound control reveals its parent section and preserves sibling visibility.

## Configure global context settings

`XrmMockGenerator.context` is the concrete global context shared by `Xrm.Utility.getGlobalContext()` and legacy `Xrm.Page.context`. Use its mock-specific members for APIs missing from supported `@types/xrm` versions:

```ts
import { ClientContextMock, WindowMock, XrmMockGenerator } from "xrm-mock";

const xrm = XrmMockGenerator.initialise();
const context = XrmMockGenerator.context;
context.orgUniqueName = "Contoso";
context.prependOrgName("/test"); // "/Contoso/test"
context.isOnPremises(); // false; the existing isOnPremise() alias also works
const client = context.client as ClientContextMock;
client.clientState = "Offline";
client.formFactor = 3;
client.networkAvailable = true;
await context.saveSettingValue("feature", false, { overrideScope: 2 });
context.getCurrentAppSetting("feature"); // false
context.responses.saveSettingValue.rejectsOnce({ errorCode: 403, message: "Denied" });
try { await context.saveSettingValue("feature", true); } catch { /* remains false */ }
context.saveSettingValueCalls; // settingName, value and options for each completed attempt

// A local facade for standalone HTML web resource tests; no host global is replaced.
const resourceWindow = new WindowMock(xrm);
const GetGlobalContext = () => resourceWindow.GetGlobalContext();
GetGlobalContext(); // the original context, even after another initialise()
```

The client constructor still accepts its original two arguments. Form factor defaults to desktop (`1`) for Web/Outlook and tablet (`2`) for Mobile; seed `0` through `3` or change `formFactor` for another device. `isOffline()` follows the current `clientState`. By default network availability follows that state too; set `networkAvailable` to model connectivity independently, or clear it with `undefined` to restore the default.

Seed `UserSettingsMock.timeZoneOffset` through its constructor for `userSettings.getTimeZoneOffsetMinutes()`; it defaults to zero. `OrganizationSettingsMock` accepts `isTrialOrganization`, `organizationExpiryDate` and `fullNameConventionCode`, defaulting to `false`, `null` and `1` (FirstName LastName). Supply these mocks in a `ContextMock`, then pass it to `initialise({ context })`. Injected user and organisation settings retain their identity.

Setting saves resolve asynchronously by default. `responses.saveSettingValue` supports queued and persistent success/failure outcomes; failures leave the value unchanged. Each context has its own response queue, history and copy of seeded settings. This fixture stores one effective value per setting: it records `overrideScope` (`1` environment, `2` app) and `solutionUniqueName` without simulating Dataverse precedence or solution permissions. Unknown names return the [documented `null`](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/get-update-setting-value-using-code), including inherited object names. Supported Xrm typings still declare a non-null result, so the existing method signature is retained. This corrects the previous `undefined` default and reversed path order; the added fixtures preserve existing constructors and are released as a minor version.

## Encode labels and XML

`XrmMockGenerator.initialise()` provides `Xrm.Encoding`. The exported
`EncodingMock` also works directly in Node without a browser or DOM.

```typescript
const { Encoding } = XrmMockGenerator.initialise();
const label = Encoding.htmlEncode("R&D <café>"); // "R&amp;D &lt;café&gt;"
const attribute = Encoding.xmlAttributeEncode("O'Reilly\nR&D"); // "O&apos;Reilly&#10;R&amp;D"
const original = Encoding.htmlDecode("&copy; &#x1F600;"); // "© 😀"
```

The HTML encoders escape `&`, `<`, `>`, double quotes and apostrophes using
`&amp;`, `&lt;`, `&gt;`, `&quot;` and `&#39;`. XML uses `&apos;` for apostrophes.
Attribute encoders also encode tab, LF and CR as numeric references for quoted
attribute values. Other Unicode stays unchanged; existing entities are encoded
again. `htmlDecode` performs one pass over HTML named and numeric references,
including supplementary characters. It preserves unknown references and literal
markup. These are string helpers, not an HTML parser or sanitizer; live clients
may choose equivalent entity spellings. Explicit encoding implementations passed
to `new XrmStaticMock({ encoding })` retain their identity.

## Supply device results

Configure all six [Xrm.Device operations](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/xrm-device)
with `DeviceMock.responses`. The mock uses your data without accessing hardware
or requesting permissions.

```ts
import { DeviceMock, XrmMockGenerator } from "xrm-mock";

async function scan() {
  const device = XrmMockGenerator.initialise().Device as DeviceMock;
  device.responses.getBarcodeValue.resolvesOnce("0123456789");
  const barcode = await Xrm.Device.getBarcodeValue();
  expect(barcode).toBe("0123456789");
  expect(device.calls).toEqual([{ method: "getBarcodeValue", args: [] }]);
}
```

`responses` supports `captureAudio`, `captureImage`, `captureVideo`, `pickFile`,
`getBarcodeValue` and `getCurrentPosition`. Capture results use
`Xrm.Device.CaptureFileResponse`; file picking returns an array of those results,
barcode scanning returns a string, and position fixtures use
`Xrm.Device.GetCurrentPositionResponse`. Image and file settings are optional and
recorded unchanged in each call's argument tuple. Calls enter `device.calls` when
the asynchronous operation completes, including failures. Queued outcomes are
reserved at invocation, before later fixture changes.

Use `rejectsOnce(error)` for a supplied denial or cancellation error, or explicitly
resolve `pickFile` with `[]` for an empty selection. An unconfigured operation
rejects asynchronously with `No response configured for Xrm.Device.<method>.`;
this replaces the previous synchronous `Not implemented.` exception. These are
mock fixture policies, without device-specific error codes or permission checks.
Response `reset()` clears queued and persistent outcomes while keeping history;
`initialise()` creates independent responses and history for the new device.
Existing injected implementations and caller-replaced method stubs still work.

## Side panes and preview panels

`Xrm.App.sidePanes` supports creation, lookup, selection, navigation and closing.
Use the concrete mock's `navigationCalls` to check the exact page inputs and
optional navigation settings after awaiting navigation:

```typescript
import { PanelMock, XrmMockGenerator } from "xrm-mock";

async function openAccount() {
  const xrm = XrmMockGenerator.initialise();
  const panes = xrm.App.sidePanes;
  const pane = panes.getPane("account") || await panes.createPane({
    paneId: "account", title: "Account", width: 400, isSelected: false,
  });
  pane.select();
  await pane.navigate({ pageType: "entityrecord", entityName: "account", entityId: "1" });
  const input = pane.navigationCalls[0].pageInput;
  pane.close();

  // Xrm.Panel is a separate Microsoft preview API.
  const panel = xrm.Panel as PanelMock;
  panel.loadPanel("/WebResources/help.html", "Help");
  return { input, previewCalls: panel.loadPanelCalls };
}
```

Omitted IDs are generated uniquely within each collection. Creating a pane selects
it and expands `state` to `1`; `isSelected: false` preserves the existing selection
and state. Set `state = 0` to collapse. Supplied options are retained as mutable
pane properties; `hideHeader` defaults to `false`. `getAllPanes()` returns an array
snapshot with the original pane objects, and unknown IDs return `undefined`.

Fixture conventions: no selection returns `undefined` at runtime, although the
supported Xrm typings declare a non-null `getSelectedPane()` result. Guard it when
no pane may be selected. Closing the selected pane clears selection and collapses
the group; closing another pane preserves selection. Closing twice is harmless,
and a closed pane cannot select itself or affect a replacement with the same ID.
Duplicate live IDs and navigation on a closed pane reject asynchronously.
Navigation resolves without a result and records its arguments when it completes.
These fixtures do not render pages or make network requests. Fresh initialisation
resets panes and preview history; retained references stay with their original owner.

See Microsoft's [side pane API](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/xrm-app-sidepanes)
and [preview Panel API](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/xrm-panel).
This additive mock support uses a minor release and preserves directly injected
`Xrm.Panel` implementations.

## Compatibility and scope

- Existing scripts using `Xrm.Page` still work. The legacy page and the form context share the same data and UI. New scripts should use the execution context.
- CommonJS consumers can continue using `const { XrmMockGenerator } = require("xrm-mock");`. The AMD bundle remains available at `build/index.js`.
- The mock supports selected Client API behaviour. It returns your configured Web API responses without running OData queries or persisting records in Dataverse. Use a live environment to verify event registration, server behaviour and the rendered UI.

## Contribute

Use Node.js 22.13+ on the 22.x line, 24.x or 26.x and run `npm ci` in the repository.

Follow the [test-first workflow](AGENTS.md) for features and fixes. In [OpenCode](.opencode/commands/), use `/spec new <feature>`, `/bugfix triage <symptom>`, `/test-first <behaviour>` or `/constitution check`.

| Command | Purpose |
| --- | --- |
| `npm run build` | Build CommonJS and AMD output, lint, type-check source, tests and the strict consumer, and run tests with coverage |
| `npm run test-no-cover` | Run the Jest suite without coverage |
| `npm run test-no-cover -- --runTestsByPath test/xrm-mock-generator/attribute.test.ts` | Run one test file using the Jest cache |
| `npm run test-no-cover -- --watch --runTestsByPath test/xrm-mock-generator/attribute.test.ts` | Watch one test file and rerun affected tests |
| `npm run test-no-cover -- --randomize --seed=31` | Check for order-dependent tests with a repeatable shuffle |
| `npm test` | Run Jest with coverage |
| `npm run lint` | Check sources, tests and build scripts with ESLint |
| `npm run tsc` | Regenerate the tracked CommonJS files and declarations in `dist` |
| `npm run check:dist` | Compare CommonJS and AMD output with an independent empty-directory build, including the complete tracked file list |
| `npm run test:check` | Type-check every source and Jest test file with `noImplicitAny` |
| `npm run test:types` | Type-check a strict TypeScript consumer against the built package |

Include regenerated `dist` files when changing the library. CI also installs the npm tarball in separate projects with older and current Xrm typings. Please include a minimal reproduction and your TypeScript and `@types/xrm` versions when [reporting issues](https://github.com/davidjbclark/xrm-mock/issues).

Run `npm run build` before `npm run check:dist`. The check detects extra, missing and outdated files, including outputs left behind by deleted sources and new outputs omitted from Git. Source maps embed their TypeScript sources, so installed CommonJS and AMD packages can be debugged without the repository. See the [distribution decision](.constitution/distribution.md) for size measurements and why generated files remain tracked.

The VS Code **Debug Tests** launch runs the active test file in band with the Jest cache enabled. Jest transforms the TypeScript, so a source build is not needed for focused runs. Tests that inspect `dist` or the AMD bundle still need `npm run build` first.

CI runs all functional tests on Node 22, 24 and 26. Node 24 collects coverage, runs ESLint and shuffles with seed 31; the other versions run without coverage. Every version still builds both module formats, checks source and consumer types, checks the complete generated distribution and tests an isolated installed tarball. `npm run build:ci` performs compilation and type checks; CI schedules tests and lint separately. The full local `npm run build` retains coverage and lint. Each CI job retains its Jest JSON results for seven days so test names and counts can be compared across versions.

Source and Jest tests share `noImplicitAny`. See the [strict-checking migration plan](.constitution/type-checking.md) for the remaining work and public declaration guidance.

### Publish a release

To release, bump the stable version in `package.json` and `package-lock.json` in a pull request to `main`. A merge without a version bump only runs CI.

After all three builds pass, [CI](.github/workflows/ci.yml) verifies that the new commit matches a merged PR and that the version is higher than the previous stable version on `main` and all stable versions on npm. It publishes the tarball tested on Node 24 with provenance. Direct pushes, prereleases and already published versions are skipped.

For one-time setup, restrict the GitHub `npm` environment to the `main` branch. In the package's [npm trusted publisher settings](https://docs.npmjs.com/trusted-publishers/), allow GitHub Actions to run `npm publish` for `davidjbclark/xrm-mock`, workflow `ci.yml`, environment `npm`. No npm token is needed. If authorization fails, fix the publisher settings and rerun the failed jobs on the original merge.

[MIT license](LICENSE)
