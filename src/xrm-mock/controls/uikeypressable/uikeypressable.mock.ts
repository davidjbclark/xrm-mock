import { removeHandler } from "../../../xrm-mock-generator/helpers/array.helper";

export class UiKeyPressableMock implements Xrm.Controls.UiKeyPressable {
    constructor(public keyPressHandlers?: Xrm.Events.ContextSensitiveHandler[]) {
        this.keyPressHandlers = keyPressHandlers || [];
    }

    public addOnKeyPress(handler: Xrm.Events.ContextSensitiveHandler): void {
        this.keyPressHandlers.push(handler);
    }

    public fireOnKeyPress(eventContext?: Xrm.Events.EventContext): void {
        this.keyPressHandlers.forEach((k) => {
            k(eventContext);
        });
    }

    public removeOnKeyPress(handler: Xrm.Events.ContextSensitiveHandler): void {
        removeHandler(this.keyPressHandlers, handler);
    }
}
