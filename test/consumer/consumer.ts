// Compiled against dist locally and the packed npm module in CI.
import { OpenWebresourceOptionsMock, StageMock, StepMock, XrmMockGenerator } from "xrm-mock";
import { LookupAttributeMock } from "xrm-mock/dist/xrm-mock/attributes/lookupattribute/lookupattribute.mock";

const xrm: Xrm.XrmStatic = XrmMockGenerator.initialise();
const context: Xrm.Events.EventContext = XrmMockGenerator.getEventContext();
const form: Xrm.FormContext = XrmMockGenerator.getFormContext();
const attributes = XrmMockGenerator.Attribute;
const name: Xrm.Attributes.StringAttribute = attributes.createString("firstname", "Joe");
const approved: Xrm.Attributes.BooleanAttribute = attributes.createBoolean("approved", false);
const birthdate: Xrm.Attributes.DateAttribute = attributes.createDate("birthdate");
const credit: Xrm.Attributes.NumberAttribute = attributes.createNumber({ name: "creditlimit", attributeType: "money" });
const lookup: Xrm.Attributes.LookupAttribute = new LookupAttributeMock({ name: "primarycontactid" });
const choice: Xrm.Attributes.OptionSetAttribute = attributes.createOptionSet("partytype", 1, [{ text: "Family", value: 1 }]);

if (context.getFormContext() !== form || xrm.Page.getAttribute("firstname") !== name) {
    throw new Error("The form and legacy Xrm.Page must share attributes");
}
if (approved.getValue() || birthdate.getValue() !== null || credit.getAttributeType() !== "money"
    || lookup.getValue() !== null || choice.getValue() !== 1) {
    throw new Error("Unexpected attribute values");
}

const step = new StepMock("Name", "firstname", true);
const stage = new StageMock("1", "Qualify", "active", undefined, [step]);
const legacy: Xrm.ProcessFlow.Step[] = stage.getSteps();
const modern: Xrm.Collection.ItemCollection<Xrm.ProcessFlow.Step> = stage.getSteps();
const typedStage: Xrm.ProcessFlow.Stage = stage;
if (legacy[0] !== modern.get(0) || !Object.is(typedStage.getSteps(), legacy)) {
    throw new Error("Stage steps must support both APIs");
}

const options = new OpenWebresourceOptionsMock(true, 400, 600);
xrm.Navigation.openWebResource("new_example.html", options);
