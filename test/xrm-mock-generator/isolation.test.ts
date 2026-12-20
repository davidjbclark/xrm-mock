import {
  DataMock, EntityMock, FormContextMock, ItemCollectionMock, StringAttributeMock, StringControlMock,
  UiMock, UtilityMock, WindowMock, XrmStaticMock,
} from "../../src/xrm-mock";
import { XrmMockGenerator } from "../../src/xrm-mock-generator";

describe("XrmMockGenerator.initialise", () => {
  let account: XrmStaticMock;

  beforeEach(() => {
    account = XrmMockGenerator.initialise({ entity: { entityName: "account" } });
  });

  it("supports generator references taken before the first initialisation", async () => {
    await jest.isolateModulesAsync(async () => {
      const { XrmMockGenerator: generator } = await import("../../src/xrm-mock-generator");
      const { Attribute, Control, Tab } = generator;
      const first = generator.initialise();
      const name = Attribute.createString("name");
      const header = Control.createString(name, "header_name");
      const tab = Tab.createTab("summary");

      expect(first.Page.getAttribute("name")).toBe(name);
      expect(first.Page.getControl("header_name")).toBe(header);
      expect(first.Page.ui.tabs.get("summary")).toBe(tab);
    });
  });

  it("keeps OnChange on the original form", () => {
    const name = XrmMockGenerator.Attribute.createString("name");
    const forms: string[] = [];
    name.addOnChange(event => {
      expect(event.getEventSource()).toBe(name);
      forms.push(event.getFormContext().data.entity.getEntityName());
    });

    XrmMockGenerator.initialise({ entity: { entityName: "contact" } });
    name.fireOnChange();

    expect(forms).toEqual(["account"]);
    expect(Xrm.Page.data.entity.getEntityName()).toBe("contact");
  });

  it("keeps Utility on the original global context", () => {
    const original = account.Utility.getGlobalContext();

    const contact = XrmMockGenerator.initialise({ entity: { entityName: "contact" } });

    expect(account.Utility.getGlobalContext()).toBe(original);
    expect(contact.Utility.getGlobalContext()).toBe(XrmMockGenerator.context);
    expect(contact.Utility.getGlobalContext()).not.toBe(original);
  });

  it("shares variables only within one OnChange dispatch", () => {
    const name = XrmMockGenerator.Attribute.createString("name");
    const values: boolean[] = [];
    name.addOnChange(event => {
      values.push(event.getSharedVariable("checked"));
      event.setSharedVariable("checked", true);
    });
    name.addOnChange(event => { values.push(event.getSharedVariable("checked")); });

    name.fireOnChange();
    name.fireOnChange();

    expect(values).toEqual([undefined, true, undefined, true]);
    expect(XrmMockGenerator.getEventContext().getSharedVariable("checked")).toBeUndefined();
  });

  it("adds attributes and their default controls to the retained generator's form", () => {
    const attributes = XrmMockGenerator.Attribute;
    const form = XrmMockGenerator.getFormContext();
    const contact = XrmMockGenerator.initialise();
    const contactName = XrmMockGenerator.Attribute.createString("name", "Jo");
    const name = attributes.createString("name", "Contoso");
    name.addOnChange(event => {
      expect(event.getContext()).toBe(account.Page.context);
      event.getFormContext().getAttribute("name").setValue("Updated");
    });

    expect(account.Page.data).toBe(form.data);
    expect(account.Page.ui).toBe(form.ui);
    expect(account.Page.getAttribute("name")).toBe(name);
    expect(form.getControl("name")).toBe(name.controls.get(0));
    name.fireOnChange();
    expect(name.getValue()).toBe("Updated");
    expect(contactName.getValue()).toBe("Jo");
    expect(Xrm).toBe(contact);
    expect(Xrm.Page.data).toBe(XrmMockGenerator.getFormContext().data);
    expect(Xrm.Page.ui).toBe(XrmMockGenerator.getFormContext().ui);
    expect(Xrm.Page.getAttribute()).toEqual([contactName]);
    expect(Xrm.Page.getControl()).toEqual([contactName.controls.get(0)]);
  });

  it("routes a retained control generator and its output events to the original form", () => {
    const controls = XrmMockGenerator.Control;
    const form = XrmMockGenerator.getFormContext();
    const name = XrmMockGenerator.Attribute.createString("name");
    XrmMockGenerator.initialise();
    const header = controls.createString(name, "header_name");
    const onOutput = jest.fn();
    header.addOnOutputChange(onOutput);

    header.fireOnOutputChange();

    const event = onOutput.mock.calls[0][0];
    expect(event.getFormContext()).toBe(form);
    expect(event.getContext()).toBe(account.Page.context);
    expect(event.getEventSource()).toBe(header);
    expect(account.Page.getControl("header_name")).toBe(header);
    expect(Xrm.Page.getControl("header_name")).toBeNull();
  });

  it("adds tabs to the original UI through a retained tab generator", () => {
    const tabs = XrmMockGenerator.Tab;
    XrmMockGenerator.initialise();
    const tab = tabs.createTab("summary");

    expect(account.Page.ui.tabs.get("summary")).toBe(tab);
    expect(tab.getParent()).toBe(account.Page.ui);
    expect(Xrm.Page.ui.tabs.get("summary")).toBeNull();
  });

  it("keeps a window and directly constructed utility on their original context", () => {
    const utility = new UtilityMock();
    XrmMockGenerator.initialise();

    expect(new WindowMock(account).GetGlobalContext()).toBe(account.Page.context);
    expect(utility.getGlobalContext()).toBe(account.Page.context);
  });

  it("keeps directly constructed attributes and entities on the form active at construction", () => {
    const form = XrmMockGenerator.getFormContext();
    const name = new StringAttributeMock({ name: "name" });
    const entity = new EntityMock();
    const owners: Xrm.FormContext[] = [];
    name.addOnChange(event => { owners.push(event.getFormContext()); });
    entity.addOnSave((event: Xrm.Events.SaveEventContext) => { owners.push(event.getFormContext()); });

    XrmMockGenerator.initialise();
    name.fireOnChange();
    entity.save();

    expect(owners[0]).toBe(form);
    expect(owners[1]).toBe(form);
  });

  it("binds supplied and later added attributes to a directly constructed form", () => {
    const name = new StringAttributeMock({ name: "name" });
    const data = new DataMock(new EntityMock({ attributes: new ItemCollectionMock([name]) }));
    const form = new FormContextMock(data, new UiMock({}));
    XrmMockGenerator.initialise();
    const note = new StringAttributeMock({ name: "note" });
    data.attributes.push(note);

    for (const attribute of [name, note]) {
      const onChange = jest.fn();
      attribute.addOnChange(onChange);
      attribute.fireOnChange();
      expect(onChange.mock.calls[0][0].getFormContext()).toBe(form);
    }
  });

  it("gives a directly constructed control the form that owns its attribute", () => {
    const form = XrmMockGenerator.getFormContext();
    const attribute = XrmMockGenerator.Attribute.createString("name");
    XrmMockGenerator.initialise();
    const control = new StringControlMock({ attribute, name: "header_name" });
    const onOutput = jest.fn();
    control.addOnOutputChange(onOutput);

    control.fireOnOutputChange();

    expect(onOutput.mock.calls[0][0].getFormContext()).toBe(form);
    expect(onOutput.mock.calls[0][0].getContext()).toBe(account.Page.context);
    expect(Xrm.Page.getControl("header_name")).toBeNull();
  });

  it("shares variables through PostSave only for the current legacy save", () => {
    const form = XrmMockGenerator.getFormContext();
    const entity = form.data.entity;
    const values: boolean[] = [];
    entity.addOnSave((event: Xrm.Events.SaveEventContext) => {
      expect(event.getFormContext()).toBe(form);
      expect(event.getContext()).toBe(account.Page.context);
      values.push(event.getSharedVariable("checked"));
      event.setSharedVariable("checked", true);
    });
    entity.addOnPostSave(event => { values.push(event.getSharedVariable("checked")); });

    XrmMockGenerator.initialise();
    entity.save();
    entity.save();

    expect(values).toEqual([undefined, true, undefined, true]);
  });

  it("uses the saved entity as the legacy OnSave source", () => {
    const entity = account.Page.data.entity;
    const onSave = jest.fn();
    entity.addOnSave(onSave);
    XrmMockGenerator.initialise();
    entity.save("saveandclose");

    expect(onSave.mock.calls[0][0].getEventSource()).toBe(entity);
  });

  it("keeps a supplied entity's save handlers bound to its first form", () => {
    const entity = new EntityMock({ entityName: "lead" });
    const onSave = jest.fn();
    entity.addOnSave(onSave);
    const lead = XrmMockGenerator.initialise({ entity });
    const form = XrmMockGenerator.getFormContext();

    XrmMockGenerator.initialise();
    entity.save();

    expect(onSave.mock.calls[0][0].getFormContext()).toBe(form);
    expect(onSave.mock.calls[0][0].getContext()).toBe(lead.Page.context);
    expect(lead.Page.data.entity).toBe(entity);
  });

  it("keeps refresh responses, OnChange and Web API calls independent across forms", async () => {
    const accountData = XrmMockGenerator.getData();
    const accountApi = XrmMockGenerator.WebApi;
    const accountName = XrmMockGenerator.Attribute.createString("name");
    const contact = XrmMockGenerator.initialise();
    const contactData = XrmMockGenerator.getData();
    const contactApi = XrmMockGenerator.WebApi;
    const contactName = XrmMockGenerator.Attribute.createString("name");
    const forms: string[] = [];
    const recordForm = (event: Xrm.Events.EventContext) => {
      forms.push(event.getFormContext().data.entity.getEntityName());
    };
    accountName.addOnChange(recordForm);
    contactName.addOnChange(recordForm);
    accountData.responses.refresh.resolvesOnce({ name: "Contoso" });
    contactData.responses.refresh.resolvesOnce({ name: "Jo" });
    accountApi.retrieveRecord("account", "1").resolvesOnce({ name: "First" });
    contactApi.retrieveRecord("account", "1").resolvesOnce({ name: "Second" });

    const refreshing = accountData.refresh(false);
    expect(await contact.WebApi.retrieveRecord("account", "1")).toEqual({ name: "Second" });
    await refreshing;
    expect(contactName.getValue()).toBeNull();
    expect(contactData.refreshCalls).toEqual([]);
    await contactData.refresh(true);
    expect(accountApi.calls).toEqual([]);
    expect(await account.WebApi.retrieveRecord("account", "1")).toEqual({ name: "First" });

    expect(forms).toEqual(["account", "contact"]);
    expect(accountName.getValue()).toBe("Contoso");
    expect(contactName.getValue()).toBe("Jo");
    expect(accountData.refreshCalls).toEqual([false]);
    expect(contactData.refreshCalls).toEqual([true]);
    expect(accountApi.calls).toHaveLength(1);
    expect(contactApi.calls).toHaveLength(1);
  });
});
