import * as XrmMock from "../xrm-mock/index";
import App from "./app";
import Attribute from "./attribute";
import Context from "./context";
import Control from "./control";
import Device from "./device";
import EventContext from "./eventcontext";
import Form from "./form";
import FormContext from "./formcontext";
import Mobile from "./mobile";
import Navigation from "./navigation";
import Section from "./section";
import Tab from "./tab";
import Utility from "./utility";
import WebApi from "./webapi";

declare const global: { Xrm: Xrm.XrmStatic };

export class XrmMockGenerator {
  public static EventContext: EventContext = new EventContext();
  public static FormContext: FormContext = new FormContext();
  public static Attribute: Attribute = new Attribute();
  public static Context: Context = new Context();
  public static Control: Control = new Control();
  public static Device: Device = new Device();
  public static Mobile: Mobile = new Mobile();
  public static Tab: Tab = new Tab();
  public static Section: Section = new Section();
  public static Form: Form = new Form();
  public static Navigation: Navigation = new Navigation();
  public static WebApi: WebApi = new WebApi();
  public static Utility: Utility = new Utility();
  public static App: App = new App();

  public static context: XrmMock.ContextMock;
  public static formContext: XrmMock.FormContextMock;
  public static eventContext: XrmMock.EventContextMock;

  public static initialise(components?: IXrmGeneratorComponents): XrmMock.XrmStaticMock {
    components = components || {};

    const context = components.context || Context.createContext();
    const form = FormContext.createFormContext(components.entity, components.ui, components.process);
    const event = (form.data as XrmMock.DataMock).eventContext;
    event.context = context;
    const webApi = new WebApi();

    const xrm = new XrmMock.XrmStaticMock({
      app: App.createApp(),
      device: Device.createDevice(),
      encoding: new XrmMock.EncodingMock(),
      mobile: Mobile.createMobile(),
      navigation: Navigation.createNavigation(),
      panel: new XrmMock.PanelMock(),
      page: new XrmMock.PageMock(context, form),
      utility: Utility.createUtility(context, form.data.entity),
      webApi: WebApi.createApi(context.client, webApi),
    });

    this.context = context;
    this.formContext = form;
    this.eventContext = event;
    this.Control = new Control(form);
    this.Attribute = new Attribute(form, this.Control);
    this.Tab = new Tab(form);
    this.WebApi = webApi;

    if (typeof global === "undefined") {
      window.Xrm = xrm;
    } else {
      global.Xrm = xrm;
    }

    return xrm;
  }

  public static getEventContext(): XrmMock.EventContextMock {
    return this.eventContext;
  }

  public static getData(): XrmMock.DataMock {
    return this.formContext.data as XrmMock.DataMock;
  }

  /** Return a snapshot of the active form notifications in display order, newest first. */
  public static getFormNotifications(): XrmMock.UiMock["formNotifications"][number][] {
    const ui = this.formContext.ui as XrmMock.UiMock;
    return (ui.formNotifications ?? []).map(notification => ({ ...notification }));
  }

  public static getFormContext(): XrmMock.FormContextMock {
    return this.formContext;
  }
}

export interface IXrmGeneratorComponents {
  context?: XrmMock.ContextMock;
  ui?: XrmMock.IUiComponents;
  entity?: XrmMock.IEntityComponents;
  process?: Xrm.ProcessFlow.ProcessManager;
}
