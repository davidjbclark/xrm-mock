import { withHandlerTimeout } from "../async/handlertimeout";
import type { DataMock } from "../data/data.mock";
import { EventContextMock } from "../events/eventcontext/eventcontext.mock";
import { EventContextWithEventArgsMock } from "../events/eventcontextwitheventargs.mock";
import type { UiMock } from "../ui/ui.mock";

// A control can outlive the active Xrm.Page. Keep its owner off the public control shape.
export const controlForms = new WeakMap<Xrm.Controls.Control, Xrm.FormContext>();

export class FormContextMock implements Xrm.FormContext {
  public data: Xrm.Data;
  public ui: Xrm.Ui;

  constructor(data: Xrm.Data, ui: Xrm.Ui) {
    this.data = data;
    this.ui = ui;
    const event = (data as DataMock).eventContext;
    if (event instanceof EventContextMock && !event.formContext) event.formContext = this;
    ui.controls.forEach(control => controlForms.set(control, this));
  }

  /** Run the initial load of a seeded form, including data OnLoad and Loaded. */
  public async fireOnLoad(): Promise<void> {
    await this.runLoadHandlers("OnLoad");
    await (this.data as DataMock).fireInitialLoad(this);
    await this.runLoadHandlers("Loaded");
  }

  private async runLoadHandlers(phase: "OnLoad" | "Loaded"): Promise<void> {
    const ui = this.ui as UiMock;
    const parent = (this.data as DataMock).eventContext;
    const sharedVariables = { ...parent.sharedVariables };
    const handlers = (phase === "OnLoad" ? ui.onLoadHandlers : ui.loadedHandlers).slice();
    for (let depth = 0; depth < handlers.length; depth++) {
      let timeoutDisabled = false;
      const event = new EventContextWithEventArgsMock<Xrm.Events.LoadEventArgumentsAsync>({
        context: parent.context,
        formContext: this,
        // The Client API uses the UI as the source, but @types/xrm omits it.
        eventSource: ui as unknown as ReturnType<Xrm.Events.EventContext["getEventSource"]>,
        depth,
        sharedVariables,
        eventArgs: {
          getDataLoadState: () => XrmEnum.FormDataLoadState.InitialLoad,
          disableAsyncTimeout: () => { timeoutDisabled = true; },
        },
      });
      // @types/xrm declares even async load handlers as returning void.
      const handler = handlers[depth];
      const result = handler(event) as void | PromiseLike<void>;
      if (result && typeof result.then === "function") {
        await (phase === "OnLoad" && !timeoutDisabled ? withHandlerTimeout(phase, result) : result);
      }
    }
  }

  public getAttribute<T extends Xrm.Attributes.Attribute>(attributeNameOrIndex: number | string): T;
  public getAttribute<T extends Xrm.Attributes.Attribute>(delegateFunction?: Xrm.Collection.MatchingDelegate<T>): T[];

  public getAttribute<T extends Xrm.Attributes.Attribute>(param?: number | string |
      Xrm.Collection.MatchingDelegate<T>): T | Xrm.Attributes.Attribute[] {
    if (!arguments.length) {
      return this.data.entity.attributes.get();
    } else if (param && typeof param === "string") {
      return this.data.entity.attributes.get<T>(param);
    } else if (typeof param === "number") {
      return this.data.entity.attributes.get(param) as T;
    } else if (typeof param === "function") {
      return this.data.entity.attributes.get(param as Xrm.Collection.MatchingDelegate<T>) as T[];
    }
    throw new Error(`Collection.Get called with unknown parameter type: ${typeof param}`);
  }

  public getControl<T extends Xrm.Controls.Control>(controlNameOrIndex: string | number): T;
  public getControl<T extends Xrm.Controls.Control>(delegateFunction?: Xrm.Collection.MatchingDelegate<T>): T[];

  public getControl<T extends Xrm.Controls.Control>(param?: number | string |
    Xrm.Collection.MatchingDelegate<T>): T | T[] {
    if (!arguments.length || param === undefined || param === null) {
      return this.ui.controls.get() as T[];
    } else if (typeof param === "string") {
      return this.ui.controls.get<T>(param);
    } else if (typeof param === "number") {
      return this.ui.controls.get(param) as T;
    } else if (typeof param === "function") {
      return this.ui.controls.get(param as Xrm.Collection.MatchingDelegate<T>) as T[];
    }
    throw new Error(`Collection.Get called with unknown parameter type: ${typeof param}`);
  }
}
