// Compiled against dist locally and the packed npm module in CI.
import {
    AppSidePaneMock, PanelMock, SidePanesMock,
    ClientContextMock, ContextMock, DeviceMock, EncodingMock, OrganizationSettingsMock, UserSettingsMock, WindowMock,
    ExecuteResponseMock, ItemCollectionMock, OpenWebresourceOptionsMock, ProcessDictionaryMock, ProcessManagerMock, ProcessMock, StageMock, StepMock,
    FormItemMock, StringAttributeMock, StringControlMock, UiMock, UtilityMock, WebApiOfflineMock,
    XrmMockGenerator, EntityMetadataMock, MainFormDescriptor, UtilityCall,
} from "xrm-mock";
import { LookupAttributeMock } from "xrm-mock/dist/xrm-mock/attributes/lookupattribute/lookupattribute.mock";
import { FormContextMock as DeepFormContextMock } from "xrm-mock/dist/xrm-mock/formcontext/formcontext.mock";
import { PageMock as DeepPageMock } from "xrm-mock/dist/xrm-mock/page/page.mock";
import AttributeGenerator from "xrm-mock/dist/xrm-mock-generator/attribute";
import ControlGenerator from "xrm-mock/dist/xrm-mock-generator/control";

XrmMockGenerator.initialise();
const securedColumn = XrmMockGenerator.Attribute.createString({
    name: "securedColumn", userPrivilege: { canCreate: false, canRead: true, canUpdate: false },
}, { name: "securedControl", outputs: { score: { value: 0 } } });
const securedControl = securedColumn.controls.get(0);
const parentEntity: Xrm.Entity = securedColumn.getParent();
const privileges: Xrm.Privilege = securedColumn.getUserPrivilege();
const output: Xrm.Controls.FieldControlOutput = securedControl.getOutputs().score;
if (parentEntity !== XrmMockGenerator.getFormContext().data.entity || privileges.canCreate || !privileges.canRead || privileges.canUpdate || output.value !== 0) {
    throw new Error("Expected typed column ownership, privileges and control output fixtures");
}
const tagColumn = XrmMockGenerator.Attribute.createLookup("tagColumn", { id: "1", entityType: "account", name: "Acme" });
const tagControl = tagColumn.controls.get(0);
XrmMockGenerator.Control.createLookup({
    name: "seededTagControl", attribute: tagColumn,
    onLookupTagHandlers: [event => { event.getEventArgs().preventDefault(); }],
});
tagControl.firePreSearch();
tagControl.addOnLookupTagClick(event => { event.getEventArgs().preventDefault(); });
const tagEvent: Xrm.Events.LookupTagClickEventContext = tagControl.fireOnLookupTagClick();
const explicitTagEvent: Xrm.Events.LookupTagClickEventContext = tagControl.fireOnLookupTagClick({
    id: "2", entityType: "contact", fieldName: "tagColumn",
});
if (!tagEvent.getEventArgs().isDefaultPrevented() || explicitTagEvent.getEventArgs().getTagValue().id !== "2") {
    throw new Error("Expected generated lookup events with typed tag values and cancellation");
}
const mock = XrmMockGenerator.initialise();
for (const encoding of [mock.Encoding, new EncodingMock()] as Xrm.Encoding[]) {
    const html: string = encoding.htmlEncode("&<>\"' café 日本語 😀");
    const xml: string = encoding.xmlEncode("&<>\"' café 日本語 😀");
    if (html !== "&amp;&lt;&gt;&quot;&#39; café 日本語 😀"
        || xml !== "&amp;&lt;&gt;&quot;&apos; café 日本語 😀"
        || encoding.htmlAttributeEncode("\"'\t\n\r") !== "&quot;&#39;&#9;&#10;&#13;"
        || encoding.xmlAttributeEncode("\"'\t\n\r") !== "&quot;&apos;&#9;&#10;&#13;"
        || encoding.htmlDecode("&amp;lt; &copy; &#x1F600; &NotEqualTilde;") !== "&lt; © 😀 \u2242\u0338"
        || encoding.htmlDecode(html) !== "&<>\"' café 日本語 😀") {
        throw new Error("Expected Node-compatible HTML and XML encoding through both public APIs");
    }
}
const commandUi = new UiMock({ viewPortHeight: 720, viewPortWidth: 1280, formType: 2 });
const typedUi: Xrm.Ui = commandUi;
typedUi.refreshRibbon(true);
typedUi.close();
typedUi.setFormEntityName("Customer");
const closeCount: number = commandUi.closeCalls;
const ribbonInputs: (boolean | undefined)[] = commandUi.refreshRibbonCalls;
const formLabel: string = commandUi.formEntityName;
const commandForm = new FormItemMock({ id: "commands", label: "Commands" });
const typedFormItem: Xrm.Controls.FormItem = commandForm;
typedFormItem.navigate();
const navigationCount: number = commandForm.navigateCalls;
if (closeCount !== 1 || ribbonInputs[0] !== true || formLabel !== "Customer" || navigationCount !== 1
    || typedUi.getViewPortHeight() !== 720 || typedUi.getViewPortWidth() !== 1280 || typedUi.getFormType() !== 2) {
    throw new Error("Expected observable, typed UI commands and fixtures");
}
const globalClient = new ClientContextMock("Mobile", "Offline", { formFactor: 3, networkAvailable: true });
const globalUser = new UserSettingsMock({
    isGuidedHelpEnabled: false, isHighContrastEnabled: false, isRTL: false,
    userId: "user", userName: "Test", timeZoneOffset: -330,
});
const globalOrganization = new OrganizationSettingsMock({
    isTrialOrganization: true, organizationExpiryDate: new Date("2027-01-01T00:00:00Z"), fullNameConventionCode: 0,
});
const globalContext = new ContextMock({
    clientContext: globalClient, userSettings: globalUser, organizationSettings: globalOrganization,
    onPremise: true, orgUniqueName: "Contoso",
});
const onPremises: boolean = globalContext.isOnPremises();
const trial: boolean = globalOrganization.isTrialOrganization;
const expiry: Date | null = globalOrganization.organizationExpiryDate;
const nameConvention: number = globalOrganization.fullNameConventionCode;
const saved: Xrm.Async.PromiseLike<void> = globalContext.saveSettingValue("setting", false, { overrideScope: 2 });
globalContext.responses.saveSettingValue.resolvesOnce(undefined);
const resourceWindow = new WindowMock(mock);
const GetGlobalContext = () => resourceWindow.GetGlobalContext();
if (!onPremises || !trial || !expiry || nameConvention !== 0
    || globalClient.getFormFactor() !== 3 || !globalClient.isOffline() || !globalClient.isNetworkAvailable()
    || globalUser.getTimeZoneOffsetMinutes() !== -330 || globalContext.prependOrgName("/test") !== "/Contoso/test"
    || GetGlobalContext() !== mock.Utility.getGlobalContext()) throw new Error("Expected configured global context fixtures");
void saved.then(() => {
    if (globalContext.getCurrentAppSetting("setting") !== false || globalContext.saveSettingValueCalls.length !== 1) {
        throw new Error("Expected an observable setting save");
    }
});
const xrm: Xrm.XrmStatic = mock;
const context: Xrm.Events.EventContext = XrmMockGenerator.getEventContext();
const form: Xrm.FormContext = XrmMockGenerator.getFormContext();

// Compile-only examples: never execute unguarded lookups, including on the inferred concrete form.
function unguardedLookups() {
    const concrete = XrmMockGenerator.getFormContext();
    // @ts-expect-error A named attribute may be missing.
    concrete.getAttribute("missing").getName();
    // @ts-expect-error An indexed attribute may be missing.
    concrete.getAttribute(999).getName();
    // @ts-expect-error A named control may be missing.
    concrete.getControl("missing").getName();
    // @ts-expect-error An indexed control may be missing.
    concrete.getControl(999).getName();
    // @ts-expect-error Explicit attribute generics must also require a guard.
    concrete.getAttribute<StringAttributeMock>("missing").getMaxLength();
    // @ts-expect-error Explicit control generics must also require a guard.
    concrete.getControl<StringControlMock>(999).getAttribute();
    // @ts-expect-error The legacy page has the same nullable attribute contract.
    mock.Page.getAttribute("missing").getName();
    // @ts-expect-error The legacy page has the same nullable control contract.
    mock.Page.getControl(999).getName();
}
void unguardedLookups;
const contentTab = XrmMockGenerator.Tab.createTab("content", "Content", true);
if (contentTab.getContentType() !== "cardSections") throw new Error("Expected the default tab content mode");
contentTab.setContentType("singleComponent");
contentTab.setDisplayState("collapsed");
if (contentTab.getContentType() !== "singleComponent") throw new Error("Expected an independent tab content mode");
contentTab.setContentType("cardSections");
if (contentTab.getContentType() !== "cardSections" || contentTab.getDisplayState() !== "collapsed") {
    throw new Error("Expected content and display state to remain independent");
}
form.ui.setFormNotification("First", "INFO", "one");
form.ui.setFormNotification("Second", "WARNING", "two");
const secondLevel: Xrm.FormNotificationLevel = XrmMockGenerator.getFormNotifications()[1].level;
if (secondLevel !== "INFO") throw new Error("Expected the older notification second");
form.ui.clearFormNotification("one");
form.ui.clearFormNotification("two");

const attributes = XrmMockGenerator.Attribute;
const nameMock = attributes.createString("firstname", "Joe");
const name: Xrm.Attributes.StringAttribute = nameMock;

// Keep concrete inference here; annotating as Xrm.FormContext would hide a mock typing regression.
const concrete = XrmMockGenerator.getFormContext();
const namedAttribute = concrete.getAttribute<StringAttributeMock>("firstname");
const indexedAttribute = concrete.getAttribute<StringAttributeMock>(0);
const namedControl = concrete.getControl<StringControlMock>("firstname");
const indexedControl = concrete.getControl<StringControlMock>(0);
if (!namedAttribute || !indexedAttribute || !namedControl || !indexedControl) {
    throw new Error("Expected seeded attributes and controls");
}
const maxLength: number = namedAttribute.getMaxLength();
if (indexedAttribute !== nameMock || namedControl.getAttribute() !== nameMock
    || indexedControl !== namedControl || maxLength !== nameMock.getMaxLength()) {
    throw new Error("Expected guarded lookups to retain their generic types and values");
}
const allAttributes: Xrm.Attributes.Attribute[] = concrete.getAttribute();
const allControls: Xrm.Controls.Control[] = concrete.getControl();
const matchingAttributes = concrete.getAttribute((attribute: StringAttributeMock) => attribute.getName() === "firstname");
const matchingControls = concrete.getControl((control: StringControlMock) => control.getName() === "firstname");
const matchedAttribute: StringAttributeMock = matchingAttributes[0];
const matchedControl: StringControlMock = matchingControls[0];
if (allAttributes[0] !== nameMock || allControls[0] !== namedControl
    || matchedAttribute !== nameMock || matchedControl !== namedControl) {
    throw new Error("Expected array overloads and predicate inference");
}
const formApis: Xrm.FormContext[] = [concrete, mock.Page];
for (const api of formApis) {
    if (api.getAttribute("firstname") !== nameMock || api.getAttribute(0) !== nameMock
        || api.getControl("firstname") !== namedControl || api.getControl(0) !== namedControl
        || api.getAttribute("missing") !== null || api.getAttribute(999) !== null
        || api.getControl("missing") !== null || api.getControl(999) !== null) {
        throw new Error("Expected both form APIs to return seeded items or null");
    }
}
const approved: Xrm.Attributes.BooleanAttribute = attributes.createBoolean("approved", false);

// Preserve direct construction, existing deep imports and both sets of lookup overloads.
const deepForm = new DeepFormContextMock(concrete.data, concrete.ui);
const deepPage = new DeepPageMock(mock.Utility.getGlobalContext(), deepForm);
const deepAttributes = new AttributeGenerator(deepForm, new ControlGenerator(deepForm));
const deepAttribute = deepAttributes.createString({ name: "deep" }, [{}, { name: "header_deep" }]);
const deepDate = deepAttributes.createDate({ name: "deepDate" }, { showTime: false });
const formControls: StringControlMock[] = deepForm.getControl<StringControlMock>();
const pageControls: StringControlMock[] = deepPage.getControl<StringControlMock>();
const formFiltered: StringControlMock[] = deepForm.getControl<StringControlMock>(item => item.getName() === "header_deep");
const pageFiltered: StringControlMock[] = deepPage.getControl<StringControlMock>(item => item.getName() === "header_deep");
if (formControls !== pageControls || formFiltered[0] !== pageFiltered[0]) {
    throw new Error("Expected concrete control array and predicate overloads");
}
for (const api of [deepForm, deepPage] as Xrm.FormContext[]) {
    const attribute: StringAttributeMock | null = api.getAttribute<StringAttributeMock>("deep");
    const control: StringControlMock | null = api.getControl<StringControlMock>("header_deep");
    const filtered: StringAttributeMock[] = api.getAttribute<StringAttributeMock>(item => item.getName() === "deep");
    const filteredControls: StringControlMock[] = api.getControl<StringControlMock>(item => item.getName() === "header_deep");
    const all: StringAttributeMock[] = api.getAttribute<StringAttributeMock>();
    const allControls: StringControlMock[] = api.getControl<StringControlMock>();
    if (attribute !== deepAttribute || control?.getAttribute() !== deepAttribute || filtered[0] !== deepAttribute
        || filteredControls[0] !== control || all.indexOf(deepAttribute) < 0 || allControls.indexOf(control) < 0
        || api.data !== concrete.data || api.ui !== concrete.ui || api.getAttribute(999) !== null
        || api.getControl("missing") !== null || deepDate.controls.get(0).getShowTime()) {
        throw new Error("Expected existing deep imports, constructors and lookup overloads");
    }
}
const birthdate: Xrm.Attributes.DateAttribute = attributes.createDate("birthdate");
const credit: Xrm.Attributes.NumberAttribute = attributes.createNumber({ name: "creditlimit", attributeType: "money" });
const lookup: Xrm.Attributes.LookupAttribute = new LookupAttributeMock({ name: "primarycontactid" });
const choiceMock = attributes.createOptionSet("partytype", 1, [{ text: "Family", value: 1 }]);
const choice: Xrm.Attributes.OptionSetAttribute = choiceMock;
const choiceControl: Xrm.Controls.OptionSetControl = choiceMock.controls.get(0);
const emptyChoice = attributes.createOptionSet("status", null, [{ text: "Open", value: 0 }]);
if (emptyChoice.getText() !== null) throw new Error("Expected an initially empty choice");
choiceMock.setValue(null);
if (choiceControl.getAttribute().getText() !== null) throw new Error("Expected a cleared choice");
choiceMock.setValue(1);
const channels = attributes.createMultiSelectOptionSet("channels", [1, 0], [
    { text: "Email", value: 0 }, { text: "Phone", value: 1 },
]);
const choices: Xrm.Attributes.MultiSelectOptionSetAttribute = channels;
const choicesControl: Xrm.Controls.MultiSelectOptionSetControl = channels.controls.get(0);
const secondControl: Xrm.Controls.MultiSelectOptionSetControl =
    XrmMockGenerator.Control.createMultiSelectOptionSet(channels, "header_channels");
const selected: Xrm.OptionSetValue[] = choicesControl.getAttribute().getSelectedOption();
if (selected[1].value !== 0 || secondControl.getAttribute() !== choices || choices.getInitialValue()?.[0] !== 1) {
    throw new Error("Expected both controls to share the selected choices");
}

const code = attributes.createString("code", "A");
code.setIsValid(false, "Unknown code");
if (code.isValid() || form.data.entity.isValid() || form.data.isValid()) throw new Error("Expected an invalid form");
code.setIsValid(true);
const added: boolean = code.controls.get(0).addNotification({
    messages: ["Check the code"], notificationLevel: "RECOMMENDATION", uniqueId: "check",
});
if (!added || !form.data.isValid()) throw new Error("A recommendation should allow a save");

if (context.getFormContext() !== form || xrm.Page.getAttribute("firstname") !== name) {
    throw new Error("The form and legacy Xrm.Page must share attributes");
}
if (approved.getValue() || birthdate.getValue() !== null || credit.getAttributeType() !== "money"
    || lookup.getValue() !== null || choice.getValue() !== 1) {
    throw new Error("Unexpected attribute values");
}
nameMock.isDirty = true;
const pending = { ...nameMock };
if (!pending.isDirty) throw new Error("Expected a copy to include the dirty flag");
if (!name.getIsDirty() || form.data.entity.getDataXml() !== "<contact><firstname>Joe</firstname></contact>") {
    throw new Error("Expected the explicitly dirty name in the submission");
}
name.setValue("Joe");
if (nameMock.isDirty || form.data.getIsDirty()) throw new Error("Expected the committed name to be clean");

const step = new StepMock("Name", "firstname", true);
const stage = new StageMock("1", "Qualify", "active", undefined, [step]);
const legacy: Xrm.ProcessFlow.Step[] = stage.getSteps();
const modern: Xrm.Collection.ItemCollection<Xrm.ProcessFlow.Step> = stage.getSteps();
const typedStage: Xrm.ProcessFlow.Stage = stage;
if (legacy[0] !== modern.get(0) || !Object.is(typedStage.getSteps(), legacy)) {
    throw new Error("Stage steps must support both APIs");
}

// An implicit any here would accept non-string dictionary values in strict consumers.
const dictionaryIndexIsTyped: 0 extends (1 & ConstructorParameters<typeof ProcessDictionaryMock>[0]) ? false : true = true;
const dictionary: Xrm.ProcessFlow.ProcessDictionary = new ProcessDictionaryMock("process-id");
if (!dictionaryIndexIsTyped || dictionary["process-id"] !== "process-id") {
    throw new Error("Expected a typed process dictionary with its original entry");
}

const manager = new ProcessManagerMock([new ProcessMock({
    rendered: true, stages: new ItemCollectionMock([stage]), status: "active",
})]);
let selectedStage: Xrm.ProcessFlow.Stage | undefined;
const onSelected: Xrm.Events.StageSelectedEventHandler = event => {
    selectedStage = event.getEventArgs().getStage();
};
manager.addOnStageSelected(onSelected);
manager.selectStage("1");
manager.removeOnStageSelected(onSelected);
if (selectedStage !== typedStage) throw new Error("Expected the selected process stage");
manager.addOnPreProcessStatusChange(event => event.getEventArgs().preventDefault());
manager.setStatus("aborted");
if (manager.getStatus() !== "active") throw new Error("Expected the status change to be cancelled");

const options = new OpenWebresourceOptionsMock(true, 400, 600);
xrm.Navigation.openWebResource("new_example.html", options);

async function checkAsyncHandlers() {
    const device = mock.Device as DeviceMock;
    const captured: Xrm.Device.CaptureFileResponse = {
        fileContent: "YXVkaW8=", fileName: "audio.wav", fileSize: 1, mimeType: "audio/wav",
    };
    device.responses.captureAudio.resolvesOnce(captured);
    device.responses.captureImage.resolves(captured);
    device.responses.captureVideo.resolves(captured);
    device.responses.pickFile.resolves([captured]);
    device.responses.getBarcodeValue.resolves("12345");
    device.responses.getCurrentPosition.resolves({ coords: { latitude: 51, longitude: 0 }, timestamp: 123 });
    const audio: Xrm.Device.CaptureFileResponse = await xrm.Device.captureAudio();
    const image: Xrm.Device.CaptureFileResponse = await device.captureImage();
    const video: Xrm.Device.CaptureFileResponse = await xrm.Device.captureVideo();
    const files: Xrm.Device.CaptureFileResponse[] = await device.pickFile();
    const barcode: string = await xrm.Device.getBarcodeValue();
    const position: Xrm.Device.GetCurrentPositionResponse = await xrm.Device.getCurrentPosition();
    if (audio !== captured || image !== captured || video !== captured || files[0] !== captured
        || barcode !== "12345" || position.timestamp !== 123 || device.calls.length !== 6) {
        throw new Error("Expected configured device outcomes and history");
    }
    for (const deviceCall of device.calls) {
        if (deviceCall.method === "pickFile") {
            const settings: Xrm.Device.PickFileOptions | undefined = deviceCall.args[0];
            if (settings !== undefined) throw new Error("Expected omitted file settings");
        }
    }

    const formMock = XrmMockGenerator.getFormContext();
    let loaded = false;
    formMock.ui.addOnLoad(async (event: Xrm.Events.LoadEventContext) => {
        await Promise.resolve();
        loaded = event.getFormContext() === form && event.getEventArgs().getDataLoadState() === 1;
    });
    const loading: Promise<void> = formMock.fireOnLoad();
    await loading;
    if (!loaded) throw new Error("Expected form OnLoad to finish");

    const api = XrmMockGenerator.WebApi;
    const response = new ExecuteResponseMock({ body: '{"name":"Contoso"}' });
    api.execute().resolvesOnce(response);
    const executed: Xrm.ExecuteResponse = await xrm.WebApi.online.execute({});
    if ((await executed.json()).name !== "Contoso") throw new Error("Expected a readable execute response");
    const record: Xrm.LookupValue = { entityType: "account", id: "deleted", name: "Contoso" };
    api.deleteRecord("account", "deleted").resolvesOnce(record).resolvesOnce("legacy");
    // Supported @types/xrm versions still declare string; widen only at this compatibility boundary.
    const deleted = await xrm.WebApi.deleteRecord("account", "deleted") as string | Xrm.LookupValue;
    if (typeof deleted === "string" || deleted.entityType !== "account" || deleted.id !== "deleted" || deleted.name !== "Contoso") {
        throw new Error("Expected the documented delete record reference");
    }
    const legacyDelete: string = await xrm.WebApi.deleteRecord("account", "deleted");
    if (legacyDelete !== "legacy") throw new Error("Expected a legacy string delete fixture");
    (mock.WebApi.offline as WebApiOfflineMock).offlineEntities.push("account");
    if (!xrm.WebApi.isAvailableOffline("account") || xrm.WebApi.isAvailableOffline("contact")) {
        throw new Error("Expected the root offline alias to use the configured profile");
    }
    api.reset();
    api.retrieveRecord("contact", "1").resolves({ firstname: "Alex" });
    mock.Navigation.responses.openConfirmDialog.resolvesOnce({ confirmed: false });
    const confirmation = await xrm.Navigation.openConfirmDialog({ text: "Continue?" });
    if (confirmation.confirmed) throw new Error("Expected cancellation");

    const contact: Xrm.LookupValue = { entityType: "contact", id: "1", name: "Alex" };
    mock.Utility.pageContext = { input: { pageType: "entitylist", entityName: "contact" } };
    mock.Utility.learningPathAttributeName = "data-help";
    mock.Utility.resourceStrings.contacts = { loading: "Finding contacts" };
    mock.Utility.responses.lookupObjects.resolvesOnce([contact]);
    xrm.Utility.showProgressIndicator(xrm.Utility.getResourceString("contacts", "loading"));
    const selected = await xrm.Utility.lookupObjects({ entityTypes: ["contact"] });
    xrm.Utility.refreshParentGrid(selected[0]);
    if (mock.Utility.lookupObjectsCalls[0].entityTypes[0] !== "contact"
        || mock.Utility.refreshParentGridCalls[0] !== contact || mock.Utility.progressIndicatorMessage !== "Finding contacts"
        || xrm.Utility.getPageContext().input.pageType !== "entitylist" || xrm.Utility.getLearningPathAttributeName() !== "data-help") {
        throw new Error("Unexpected utility result or call history");
    }
    xrm.Utility.closeProgressIndicator();

    form.data.entity.addOnSave(async (event: Xrm.Events.SaveEventContext) => {
        const result = await xrm.WebApi.retrieveRecord("contact", "1", "?$select=firstname");
        event.getFormContext().getAttribute<Xrm.Attributes.StringAttribute>("firstname")?.setValue(result.firstname);
    });
    await form.data.save();
    const call = api.calls[0];
    if (call.method !== "retrieveRecord" || call.args[1] !== "1" || name.getValue() !== "Alex" || form.data.getIsDirty()) {
        throw new Error("Unexpected Web API call or save outcome");
    }
    XrmMockGenerator.getData().responses.refresh.resolvesOnce({ firstname: "Sam" });
    await form.data.refresh(false);
    if (name.getValue() !== "Sam") throw new Error("Expected the refreshed name");

    const original = mock.Utility.getGlobalContext();
    const utility: Xrm.Utility = new UtilityMock();
    const next = XrmMockGenerator.initialise();
    const retained = attributes.createString("retained");
    if (utility.getGlobalContext() !== original || mock.Utility.getGlobalContext() !== original
        || mock.Page.getAttribute("retained") !== retained || next.Page.getAttribute("retained") !== null) {
        throw new Error("Expected retained mocks to stay on the original form");
    }
}

void checkAsyncHandlers().then(checkUtilityMetadata).then(verifySidePaneFixtures);

async function checkUtilityMetadata(): Promise<void> {
    const utility = new UtilityMock();
    const compatible: Xrm.Utility = utility;
    const metadata: Xrm.Metadata.EntityMetadata = new EntityMetadataMock({ LogicalName: "account" });
    const descriptor: MainFormDescriptor = {
        Attributes: ["name"], EntityLogicalName: "account", Id: "main", Label: "Account",
        Name: "Account", Sections: "general", ShowLabel: true, Visible: true,
    };
    utility.responses.getEntityMetadata.when((entity, attributes) => entity === "account" && attributes?.[0] === "name")
        .resolves(metadata);
    utility.responses.getEntityMainFormDescriptor.when((entity, formId) => entity === "account" && formId === undefined)
        .resolves(descriptor);
    utility.responses.getAllowedStatusTransitions.when((entity, stateCode) => entity === "account" && stateCode === 0)
        .resolves([1, 2]);
    utility.responses.invokeProcessAction.when((name, parameters) => name === "new_Approve" && parameters?.approved === true)
        .resolves({ approved: true });
    const actualMetadata: Xrm.Metadata.EntityMetadata = await compatible.getEntityMetadata("account", ["name"]);
    const form: MainFormDescriptor = await utility.getEntityMainFormDescriptor("account");
    const transitions: number[] = await utility.getAllowedStatusTransitions("account", 0);
    const result = await compatible.invokeProcessAction<{ approved: boolean }>("new_Approve", { approved: true });
    const call: UtilityCall | undefined = utility.calls[0];
    if (call?.method === "getEntityMetadata") {
        const attributes: string[] | undefined = call.args[1];
        if (attributes?.[0] !== "name") throw new Error("Expected typed metadata request arguments");
    }
    if (actualMetadata !== metadata || form !== descriptor || transitions[1] !== 2 || !result.approved) {
        throw new Error("Expected typed Utility request fixtures");
    }
    // @ts-expect-error Transitions must be numeric.
    utility.responses.getAllowedStatusTransitions.resolves(["active"]);
    // @ts-expect-error Metadata must implement the Xrm interface.
    utility.responses.getEntityMetadata.resolves({ LogicalName: "account" });
    // @ts-expect-error A form descriptor must contain the documented fields.
    utility.responses.getEntityMainFormDescriptor.resolves({ Id: "main" });
}

async function verifySidePaneFixtures(): Promise<void> {
    const sideXrm = XrmMockGenerator.initialise();
    const compatible: Xrm.XrmStatic = sideXrm;
    const panes: SidePanesMock = sideXrm.App.sidePanes;
    const pane: AppSidePaneMock = await panes.createPane({ paneId: "consumer", isSelected: false });
    const input: Parameters<Xrm.App.PaneObject["navigate"]>[0] = {
        pageType: "entityrecord", entityName: "account", entityId: "1",
    };
    const options: Xrm.Navigation.NavigationOptions = { target: 1 };
    await pane.navigate(input, options);
    const call: { pageInput: typeof input; navigationOptions?: Xrm.Navigation.NavigationOptions } = {
        pageInput: input, navigationOptions: pane.navigationCalls[0].navigationOptions,
    };
    const found: AppSidePaneMock | undefined = panes.getPane("consumer");
    const selected: Xrm.App.PaneObject = compatible.App.sidePanes.getSelectedPane();
    if (found !== pane || selected !== undefined || pane.navigationCalls[0].pageInput !== input
        || call.navigationOptions !== options) {
        throw new Error("Expected typed side pane fixtures and exact navigation inputs");
    }
    pane.select();
    pane.close();
    const panel = sideXrm.Panel as PanelMock;
    panel.loadPanel("/WebResources/preview.html", "Preview");
    const loads: { url: string; title: string }[] = panel.loadPanelCalls;
    if (loads[0].title !== "Preview" || panes.getAllPanes().length !== 0) {
        throw new Error("Expected independent preview panel history");
    }
}
