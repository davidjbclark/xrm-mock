import { StageChangeEventContextMock, StageSelectedEventContextMock, XrmMockGenerator } from "../../../src";

describe("Stage event contexts", () => {
    beforeEach(() => { XrmMockGenerator.initialise(); });

    it.each([StageChangeEventContextMock, StageSelectedEventContextMock])(
        "%p shares variables with the supplied context", Context => {
            const parent = XrmMockGenerator.getEventContext();
            const event = new Context(parent);
            parent.setSharedVariable("record", "account");

            event.setSharedVariable("checked", true);

            expect(event.getSharedVariable("checked")).toBe(true);
            expect(parent.getSharedVariable("checked")).toBe(true);
            expect(event.getSharedVariable("record")).toBe("account");
        },
    );
});
