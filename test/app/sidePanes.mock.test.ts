import { XrmMockGenerator } from "../../src/xrm-mock-generator/xrm-mock-generator";
import { PanelMock } from "../../src/xrm-mock/panel/panel.mock";
import { XrmStaticMock } from "../../src/xrm-mock/xrmstatic.mock";

describe("Xrm.App.sidePanes", () => {
    beforeEach(() => { XrmMockGenerator.initialise(); });

    it("starts empty with unknown lookups and no selection", () => {
        expect(Xrm.App.sidePanes.getAllPanes()).toEqual([]);
        expect(Xrm.App.sidePanes.getPane("unknown")).toBeUndefined();
        expect(Xrm.App.sidePanes.getSelectedPane()).toBeUndefined();
        expect(Xrm.App.sidePanes.state).toBe(0);
    });

    it("resolves supplied options and selects and expands the created pane", async () => {
        const options = {
            paneId: "account", title: "Account", canClose: false, imageSrc: "icon.svg",
            hideHeader: true, width: 450, hidden: false, alwaysRender: true, keepBadgeOnSelect: true,
        };
        const pane = await Xrm.App.sidePanes.createPane(options);
        expect(pane).toMatchObject(options);
        expect(Xrm.App.sidePanes.getPane("account")).toBe(pane);
        expect(Xrm.App.sidePanes.getAllPanes()).toEqual([pane]);
        expect(Xrm.App.sidePanes.getSelectedPane()).toBe(pane);
        expect(Xrm.App.sidePanes.state).toBe(1);
        pane.width = 600;
        expect(Xrm.App.sidePanes.getPane("account")?.width).toBe(600);
        expect(options.width).toBe(450);
    });

    it("generates distinct stable IDs without colliding with supplied IDs", async () => {
        const supplied = await Xrm.App.sidePanes.createPane({ paneId: "xrm-mock-pane-1" });
        const [first, second] = await Promise.all([
            Xrm.App.sidePanes.createPane(), Xrm.App.sidePanes.createPane({}),
        ]);
        expect(first.paneId).toEqual(expect.any(String));
        expect(first.paneId).not.toBe("");
        expect(new Set([supplied.paneId, first.paneId, second.paneId]).size).toBe(3);
        expect(Xrm.App.sidePanes.getPane(first.paneId!)).toBe(first);
    });

    it("preserves selection and collapsed state for a background pane then expands on select", async () => {
        const first = await Xrm.App.sidePanes.createPane({ paneId: "first" });
        Xrm.App.sidePanes.state = 0;
        const background = await Xrm.App.sidePanes.createPane({ paneId: "background", isSelected: false });
        expect(Xrm.App.sidePanes.getSelectedPane()).toBe(first);
        expect(Xrm.App.sidePanes.state).toBe(0);
        background.select();
        expect(Xrm.App.sidePanes.getSelectedPane()).toBe(background);
        expect(Xrm.App.sidePanes.state).toBe(1);
    });

    it("keeps no selection when the first pane is created in the background", async () => {
        await Xrm.App.sidePanes.createPane({ isSelected: false });
        expect(Xrm.App.sidePanes.getSelectedPane()).toBeUndefined();
        expect(Xrm.App.sidePanes.state).toBe(0);
    });

    it("lets a second command reuse and navigate the original pane before closing it", async () => {
        const panes = Xrm.App.sidePanes;
        const other = await panes.createPane({ paneId: "other" });
        const command = async () => panes.getPane("record") || await panes.createPane({ paneId: "record" });
        const first = await command();
        await first.navigate({ pageType: "entityrecord", entityName: "account", entityId: "1" });
        const second = await command();
        expect(second).toBe(first);
        await second.navigate({ pageType: "entityrecord", entityName: "account", entityId: "2" }, { target: 1 });
        second.close();
        second.close();
        expect(panes.getPane("record")).toBeUndefined();
        expect(panes.getAllPanes()).toEqual([other]);
        expect(panes.getSelectedPane()).toBeUndefined();
        expect(panes.state).toBe(0);
    });

    it("rejects duplicate live IDs without replacing the pane or changing selection", async () => {
        const original = await Xrm.App.sidePanes.createPane({ paneId: "same" });
        await expect(Promise.resolve(Xrm.App.sidePanes.createPane({ paneId: "same" })))
            .rejects.toThrow("already exists");
        expect(Xrm.App.sidePanes.getAllPanes()).toEqual([original]);
        expect(Xrm.App.sidePanes.getSelectedPane()).toBe(original);
    });

    it("keeps snapshots and stale closed references from changing the live collection", async () => {
        const panes = Xrm.App.sidePanes;
        const old = await panes.createPane({ paneId: "same" });
        const snapshot = panes.getAllPanes();
        snapshot.splice(0);
        expect(panes.getAllPanes()).toEqual([old]);
        old.close();
        const replacement = await panes.createPane({ paneId: "same" });
        const selected = await panes.createPane({ paneId: "selected" });
        old.select();
        old.close();
        replacement.close();
        expect(panes.getAllPanes()).toEqual([selected]);
        expect(panes.getSelectedPane()).toBe(selected);
        expect(panes.state).toBe(1);
        await expect(Promise.resolve(old.navigate({ pageType: "entitylist", entityName: "account" })))
            .rejects.toThrow("closed");
    });

    it("keeps retained panes and pending creation attached to their original initialisation", async () => {
        const original = XrmMockGenerator.initialise();
        const old = await original.App.sidePanes.createPane({ paneId: "old" });
        const pending = original.App.sidePanes.createPane({ paneId: "pending" });
        const fresh = XrmMockGenerator.initialise();
        const current = await fresh.App.sidePanes.createPane({ paneId: "current" });
        await pending;
        old.select();
        old.close();
        expect(original.App.sidePanes.getAllPanes().map(pane => pane.paneId)).toEqual(["pending"]);
        expect(fresh.App.sidePanes.getAllPanes()).toEqual([current]);
        expect(fresh.App.sidePanes.getSelectedPane()).toBe(current);
    });
});

describe("Xrm.Panel preview", () => {
    beforeEach(() => { XrmMockGenerator.initialise(); });

    it("loads preview panels on initialised Xrm without creating app side panes", () => {
        expect(Xrm.Panel.loadPanel("https://example.test/first", "First")).toBeUndefined();
        expect(Xrm.Panel.loadPanel("https://example.test/second", "Second")).toBeUndefined();
        expect(Xrm.App.sidePanes.getAllPanes()).toEqual([]);
    });

    it("supports directly constructed and injected panel implementations", () => {
        const panel = new PanelMock();
        expect(panel.loadPanel("/WebResources/preview.html", "Preview")).toBeUndefined();
        const supplied: Xrm.Panel = { loadPanel: jest.fn() };
        const direct = new XrmStaticMock({ panel: supplied });
        expect(direct.Panel).toBe(supplied);
        direct.Panel.loadPanel("/custom", "Custom");
        expect(supplied.loadPanel).toHaveBeenCalledWith("/custom", "Custom");
    });
});
