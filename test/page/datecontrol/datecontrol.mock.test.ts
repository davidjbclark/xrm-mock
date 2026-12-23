import { DateAttributeMock, DateControlMock } from "../../../src/xrm-mock";

describe("Xrm.Controls.DateControl Mock", () => {
    let control: DateControlMock;
    beforeEach(() => {
        const att = new DateAttributeMock({name: "test"});
        control = new DateControlMock({
            attribute: att,
            name: att.name,
        });
    });

    it("should get show time", () => {
        expect(control.getShowTime()).toBe(false);
    });

    it("should leave DateOnly time display and attribute format unchanged", () => {
        expect(control.getShowTime()).toBe(false);
        control.setShowTime(true);
        expect(control.getShowTime()).toBe(false);
        expect(control.getAttribute().getFormat()).toBe("date");
        control.setShowTime(false);
        expect(control.getShowTime()).toBe(false);
        expect(control.getAttribute().getFormat()).toBe("date");
    });

    it.each([false, true])("should preserve explicit DateOnly showTime %s", (showTime) => {
        const attribute = new DateAttributeMock({ name: "date", format: "date" });
        const seeded = new DateControlMock({ name: "date", attribute, showTime });

        expect(seeded.getShowTime()).toBe(showTime);
        seeded.setShowTime(!showTime);
        expect(seeded.getShowTime()).toBe(showTime);
        expect(attribute.getFormat()).toBe("date");
    });

    it("should toggle DateAndTime display without changing the attribute or another control", () => {
        const value = new Date(2026, 0, 15, 12, 30);
        const attribute = new DateAttributeMock({ name: "datetime", format: "datetime", value });
        const first = new DateControlMock({ name: "datetime", attribute });
        const second = new DateControlMock({ name: "datetime1", attribute });

        expect(first.getShowTime()).toBe(true);
        first.setShowTime(false);
        expect(first.getShowTime()).toBe(false);
        expect(second.getShowTime()).toBe(true);
        expect(attribute.getFormat()).toBe("datetime");
        first.setShowTime(true);
        expect(first.getShowTime()).toBe(true);
        expect(attribute.getFormat()).toBe("datetime");
        expect(attribute.getValue()).toEqual(value);
        expect(attribute.getIsDirty()).toBe(false);
    });
});
