import { withHandlerTimeout } from "../async/handlertimeout";
import { bindItems } from "../collection/itemcollection/itemcollection.mock";
import type { DataMock } from "../data/data.mock";
import { EventContextMock, IEventContextComponents } from "../events/eventcontext/eventcontext.mock";
import { EventContextWithEventArgsMock } from "../events/eventcontextwitheventargs.mock";
import type { UiMock } from "../ui/ui.mock";

type EventSource = EventContextMock["eventSource"] | Xrm.ProcessFlow.ProcessManager | Xrm.Controls.Tab;
const sourceForms = new WeakMap<EventSource, Xrm.FormContext>();

// Only generators retained before initialisation and directly constructed mocks need the default.
export function defaultForm(): Xrm.FormContext {
  return typeof Xrm === "undefined" ? undefined : (Xrm.Page?.data as DataMock)?.eventContext?.formContext;
}

export function captureForm(source: EventSource): void {
  const form = defaultForm();
  if (form) sourceForms.set(source, form);
}

// Handlers within one dispatch share a map. Writes never reach the form's event context.
export function createEvent(source: EventSource, owner?: EventContextMock): IEventContextComponents {
  const formContext = owner ? owner.formContext : sourceForms.get(source);
  const parent = owner ?? (formContext?.data as DataMock)?.eventContext;
  return {
    context: parent?.context,
    depth: (parent?.depth ?? 0) + 1,
    // @types/xrm omits process managers and tabs from getEventSource().
    eventSource: source as EventContextMock["eventSource"],
    formContext,
    sharedVariables: { ...parent?.sharedVariables },
  };
}

export class FormContextMock implements Xrm.FormContext {
  public data: Xrm.Data;
  public ui: Xrm.Ui;

  constructor(data: Xrm.Data, ui: Xrm.Ui) {
    this.data = data;
    this.ui = ui;
    const event = (data as DataMock).eventContext;
    if (event instanceof EventContextMock && !event.formContext) event.formContext = this;
    const bind = (source: EventSource) => sourceForms.set(source, this);
    const bindAttribute = (attribute: Xrm.Attributes.Attribute) => {
      bind(attribute);
      bindItems(attribute.controls, bind);
    };
    bind(data.entity);
    if (data.process && !sourceForms.has(data.process)) bind(data.process);
    bindItems(data.entity.attributes, bindAttribute);
    bindItems(data.attributes, bindAttribute);
    bindItems(ui.controls, bind);
    bindItems(ui.tabs, bind);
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

  public getAttribute<T extends Xrm.Attributes.Attribute>(attributeNameOrIndex: number | string): T | null;
  public getAttribute<T extends Xrm.Attributes.Attribute>(delegateFunction?: Xrm.Collection.MatchingDelegate<T>): T[];

  public getAttribute<T extends Xrm.Attributes.Attribute>(param?: number | string |
      Xrm.Collection.MatchingDelegate<T>): T | Xrm.Attributes.Attribute[] | null {
    if (!arguments.length) {
      return this.data.entity.attributes.get();
    } else if (param && typeof param === "string") {
      return this.data.entity.attributes.get<T>(param);
    } else if (typeof param === "number") {
      return this.data.entity.attributes.get(param) as T | null;
    } else if (typeof param === "function") {
      return this.data.entity.attributes.get(param as Xrm.Collection.MatchingDelegate<T>) as T[];
    }
    throw new Error(`Collection.Get called with unknown parameter type: ${typeof param}`);
  }

  public getControl<T extends Xrm.Controls.Control>(controlNameOrIndex: string | number): T | null;
  public getControl<T extends Xrm.Controls.Control>(delegateFunction?: Xrm.Collection.MatchingDelegate<T>): T[];

  public getControl<T extends Xrm.Controls.Control>(param?: number | string |
    Xrm.Collection.MatchingDelegate<T>): T | T[] | null {
    if (!arguments.length || param === undefined || param === null) {
      return this.ui.controls.get() as T[];
    } else if (typeof param === "string") {
      return this.ui.controls.get<T>(param);
    } else if (typeof param === "number") {
      return this.ui.controls.get(param) as T | null;
    } else if (typeof param === "function") {
      return this.ui.controls.get(param as Xrm.Collection.MatchingDelegate<T>) as T[];
    }
    throw new Error(`Collection.Get called with unknown parameter type: ${typeof param}`);
  }
}
