/// <reference types="xrm" />
export declare const controlForms: WeakMap<Xrm.Controls.Control, Xrm.FormContext>;
export declare class FormContextMock implements Xrm.FormContext {
    data: Xrm.Data;
    ui: Xrm.Ui;
    constructor(data: Xrm.Data, ui: Xrm.Ui);
    /** Run the initial load of a seeded form, including data OnLoad and Loaded. */
    fireOnLoad(): Promise<void>;
    private runLoadHandlers;
    getAttribute<T extends Xrm.Attributes.Attribute>(attributeNameOrIndex: number | string): T;
    getAttribute<T extends Xrm.Attributes.Attribute>(delegateFunction?: Xrm.Collection.MatchingDelegate<T>): T[];
    getControl<T extends Xrm.Controls.Control>(controlNameOrIndex: string | number): T;
    getControl<T extends Xrm.Controls.Control>(delegateFunction?: Xrm.Collection.MatchingDelegate<T>): T[];
}
