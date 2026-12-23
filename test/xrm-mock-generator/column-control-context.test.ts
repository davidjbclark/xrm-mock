import { XrmMockGenerator } from "../../src/xrm-mock-generator";
import { EntityMock, EventContextMock, FormContextMock, LookupControlMock, StringAttributeMock } from "../../src/xrm-mock";
import { EventContextWithEventArgsMock } from "../../src/xrm-mock/events/eventcontextwitheventargs.mock";
import AttributeGenerator from "../../src/xrm-mock-generator/attribute";

describe("Column ownership and control event data", () => {
    beforeEach(() => { XrmMockGenerator.initialise(); });

    it("returns the original entity through both controls after another initialisation", () => {
        const form = XrmMockGenerator.getFormContext();
        const attributes = XrmMockGenerator.Attribute;
        const column = attributes.createString({ name: "name" }, [{ name: "body" }, { name: "header" }]);
        XrmMockGenerator.initialise();
        const retained = attributes.createString("retained");
        for (const control of column.controls.get()) {
            expect(control.getAttribute().getParent()).toBe(form.data.entity);
        }
        expect(retained.getParent()).toBe(form.data.entity);
        expect(XrmMockGenerator.Attribute.createString("fresh").getParent()).toBe(XrmMockGenerator.getFormContext().data.entity);
    });

    it("binds a directly constructed column when registered on a form", () => {
        const column = new StringAttributeMock({ name: "seeded" });
        const form = XrmMockGenerator.getFormContext();
        (form.data.entity as EntityMock).attributes.push(column);
        const view = new FormContextMock(form.data, form.ui);
        expect(column.getParent()).toBe(form.data.entity);
        expect(view.data.entity).toBe(column.getParent());
    });

    it("seeds independent create, read and update privileges without sharing defaults", () => {
        const column = XrmMockGenerator.Attribute.createString(Object.assign({ name: "secured" }, {
            userPrivilege: { canCreate: false, canRead: true, canUpdate: false },
        }));
        const other = XrmMockGenerator.Attribute.createNumber("other");
        expect(column.getUserPrivilege()).toEqual({ canCreate: false, canRead: true, canUpdate: false });
        expect(other.getUserPrivilege()).toEqual({ canCreate: true, canRead: true, canUpdate: true });
        other.getUserPrivilege().canRead = false;
        expect(XrmMockGenerator.Attribute.createString("third").getUserPrivilege().canRead).toBe(true);
        expect(column.getUserPrivilege().canRead).toBe(true);
    });

    it("reads changed named outputs in a handler while preserving other controls and removed handlers", () => {
        const column = XrmMockGenerator.Attribute.createString({ name: "name" }, [
            Object.assign({ name: "body" }, { outputs: { score: { value: 0 } } }),
            Object.assign({ name: "header" }, { outputs: { score: { value: 99 } } }),
        ]);
        const [body, header] = column.controls.get();
        const seen: unknown[] = [];
        const removed = jest.fn();
        body.addOnOutputChange(removed);
        body.addOnOutputChange(context => {
            expect(context.getFormContext()).toBe(XrmMockGenerator.getFormContext());
            expect(context.getEventSource()).toBe(body);
            seen.push(body.getOutputs().score.value);
            expect(body.getOutputs().missing).toBeUndefined();
        });
        body.removeOnOutputChange(removed);
        body.fireOnOutputChange();
        body.getOutputs().score.value = false;
        body.fireOnOutputChange();
        expect(seen).toEqual([0, false]);
        expect(header.getOutputs()).toEqual({ score: { value: 99 } });
        expect(removed).not.toHaveBeenCalled();
        expect(column.getValue()).toBeNull();
    });

    it("defaults outputs to independent empty dictionaries across forms", () => {
        const first = XrmMockGenerator.Attribute.createString("first").controls.get(0);
        expect(first.getOutputs()).toEqual({});
        first.getOutputs().value = { value: "old" };
        XrmMockGenerator.initialise();
        const fresh = XrmMockGenerator.Attribute.createString("fresh").controls.get(0);
        expect(fresh.getOutputs()).toEqual({});
        expect(first.getOutputs()).toEqual({ value: { value: "old" } });
    });

    it("generates PreSearch contexts on the original form with the correct control", () => {
        const form = XrmMockGenerator.getFormContext();
        const originalContext = Xrm.Utility.getGlobalContext();
        const attributes = new AttributeGenerator(form);
        XrmMockGenerator.initialise();
        const column = attributes.createLookup({ name: "customer" }, [{ name: "body" }, { name: "header" }]);
        const seen: Xrm.Controls.Control[] = [];
        for (const control of column.controls.get()) {
            control.addPreSearch(context => {
                expect(context.getFormContext()).toBe(form);
                expect(context.getContext()).toBe(originalContext);
                seen.push(context.getEventSource() as Xrm.Controls.Control);
                control.addCustomFilter(control.getName(), "account");
            });
            (control.firePreSearch as (context?: Xrm.Events.EventContext) => void)();
        }
        expect(seen).toEqual(column.controls.get());
        expect(column.controls.get(0).filters).toEqual([{ filter: "body", entityLogicalName: "account" }]);
        expect(column.controls.get(1).filters).toEqual([{ filter: "header", entityLogicalName: "account" }]);
    });

    it("removes only the requested PreSearch handler and preserves custom context identity", () => {
        const control = XrmMockGenerator.Attribute.createLookup("customer").controls.get(0);
        const removed = jest.fn();
        const remaining = jest.fn();
        const custom = new EventContextMock({ depth: 12 });
        control.addPreSearch(removed);
        control.addPreSearch(remaining);
        control.removePreSearch(removed);
        control.removePreSearch(removed);
        control.firePreSearch(custom);
        expect(removed).not.toHaveBeenCalled();
        expect(remaining).toHaveBeenCalledWith(custom);
    });

    it("shares PreSearch variables only within a dispatch", () => {
        const control = XrmMockGenerator.Attribute.createLookup("customer").controls.get(0);
        const before: unknown[] = [];
        control.addPreSearch(context => {
            before.push(context.getSharedVariable("filter"));
            context.setSharedVariable("filter", "active");
        });
        control.addPreSearch(context => { expect(context.getSharedVariable("filter")).toBe("active"); });
        const fire = control.firePreSearch as (context?: Xrm.Events.EventContext) => void;
        fire.call(control);
        fire.call(control);
        expect(before).toEqual([undefined, undefined]);
    });

    it("generates tag values and observable cancellation while continuing other handlers", () => {
        const form = XrmMockGenerator.getFormContext();
        const column = XrmMockGenerator.Attribute.createLookup("customer", { id: "1", name: "Acme", entityType: "account" });
        const control = column.controls.get(0);
        const removed = jest.fn();
        const seen: boolean[] = [];
        control.addOnLookupTagClick(removed);
        control.addOnLookupTagClick(context => {
            expect(context.getFormContext()).toBe(form);
            expect(context.getEventSource()).toBe(control);
            expect(context.getEventArgs().getTagValue()).toEqual({ id: "1", name: "Acme", entityType: "account", fieldName: "customer" });
            seen.push(context.getEventArgs().isDefaultPrevented());
            context.getEventArgs().preventDefault();
        });
        control.addOnLookupTagClick(context => { seen.push(context.getEventArgs().isDefaultPrevented()); });
        control.removeOnLookupTagClick(removed);
        const fire = control.fireOnLookupTagClick as (context?: Xrm.Events.LookupTagClickEventContext) => Xrm.Events.LookupTagClickEventContext;
        const event = fire.call(control);
        expect(event.getEventArgs().isDefaultPrevented()).toBe(true);
        fire.call(control);
        expect(seen).toEqual([false, true, false, true]);
        expect(removed).not.toHaveBeenCalled();
        expect(column.getValue()).toEqual([{ id: "1", name: "Acme", entityType: "account" }]);
    });

    it("dispatches distinct supplied tags on empty controls without leaking cancellation", () => {
        const column = XrmMockGenerator.Attribute.createLookup({ name: "customer" }, [{ name: "body" }, { name: "header" }]);
        const seen: Xrm.TagValue[] = [];
        column.controls.get().forEach((control, index) => {
            control.addOnLookupTagClick(context => {
                seen.push(context.getEventArgs().getTagValue());
                expect(context.getEventArgs().isDefaultPrevented()).toBe(false);
                context.getEventArgs().preventDefault();
            });
            const fire = control.fireOnLookupTagClick as unknown as (tag: Xrm.TagValue) => Xrm.Events.LookupTagClickEventContext;
            const event = fire.call(control, { id: String(index), entityType: "account", fieldName: "customer" });
            expect(event.getEventArgs().isDefaultPrevented()).toBe(true);
        });
        expect(seen.map(tag => tag.id)).toEqual(["0", "1"]);
    });

    it("preserves a caller-built tag context and its event arguments", () => {
        const control = XrmMockGenerator.Attribute.createLookup("customer").controls.get(0);
        const args: Xrm.Events.LookupTagClickEventArguments = {
            getTagValue: () => ({ id: "custom", entityType: "contact", fieldName: "other" }),
            isDefaultPrevented: () => false,
            preventDefault: jest.fn(),
        };
        const custom = new EventContextWithEventArgsMock({ eventArgs: args, depth: 17 });
        const handler = jest.fn();
        control.addOnLookupTagClick(handler);
        control.fireOnLookupTagClick(custom);
        expect(handler).toHaveBeenCalledWith(custom);
        expect(handler.mock.calls[0][0].getEventArgs()).toBe(args);
    });

    it("reports a missing tag clearly when an empty lookup is clicked", () => {
        const control: LookupControlMock = XrmMockGenerator.Attribute.createLookup("customer").controls.get(0);
        expect(() => (control.fireOnLookupTagClick as (context?: Xrm.Events.LookupTagClickEventContext) => void)())
            .toThrow("No lookup tag value was supplied or selected.");
    });
});
