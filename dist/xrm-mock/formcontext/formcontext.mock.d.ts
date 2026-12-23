/// <reference types="xrm" />
import { EventContextMock, IEventContextComponents } from "../events/eventcontext/eventcontext.mock";
type EventSource = EventContextMock["eventSource"] | Xrm.ProcessFlow.ProcessManager | Xrm.Controls.Tab;
export declare function defaultForm(): Xrm.FormContext;
export declare function captureForm(source: EventSource): void;
export declare function createEvent(source: EventSource, owner?: EventContextMock): IEventContextComponents;
export declare class FormContextMock implements Xrm.FormContext {
    data: Xrm.Data;
    ui: Xrm.Ui;
    constructor(data: Xrm.Data, ui: Xrm.Ui);
    /** Run the initial load of a seeded form, including data OnLoad and Loaded. */
    fireOnLoad(): Promise<void>;
    private runLoadHandlers;
    getAttribute<T extends Xrm.Attributes.Attribute>(attributeNameOrIndex: number | string): T | null;
    getAttribute<T extends Xrm.Attributes.Attribute>(delegateFunction?: Xrm.Collection.MatchingDelegate<T>): T[];
    getControl<T extends Xrm.Controls.Control>(controlNameOrIndex: string | number): T | null;
    getControl<T extends Xrm.Controls.Control>(delegateFunction?: Xrm.Collection.MatchingDelegate<T>): T[];
}
export {};
