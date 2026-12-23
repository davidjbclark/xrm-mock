import { ClientContextMock, WebApiMock, WebApiOfflineMock, WebApiOnlineMock, WebApiResponses } from "../../src/xrm-mock";

const operations = [
  {
    method: "createRecord",
    args: ["account", { name: "Contoso" }],
    invoke: (api: Xrm.WebApiOffline) => api.createRecord("account", { name: "Contoso" }),
    configure: (responses: WebApiResponses, source: string) => {
      const result = { entityType: "account", id: source };
      responses.createRecord("account", { name: "Contoso" }).resolves(result);
      return result;
    },
  },
  {
    method: "deleteRecord",
    args: ["account", "123"],
    invoke: (api: Xrm.WebApiOffline) => api.deleteRecord("account", "123"),
    configure: (responses: WebApiResponses, source: string) => {
      responses.deleteRecord("account", "123").resolves(source);
      return source;
    },
  },
  {
    method: "retrieveRecord",
    args: ["account", "123", "?$select=name"],
    invoke: (api: Xrm.WebApiOffline) => api.retrieveRecord("account", "123", "?$select=name"),
    configure: (responses: WebApiResponses, source: string) => {
      const result = { name: source };
      responses.retrieveRecord("account", "123", "?$select=name").resolves(result);
      return result;
    },
  },
  {
    method: "retrieveMultipleRecords",
    args: ["account", "?$select=name", 5],
    invoke: (api: Xrm.WebApiOffline) => api.retrieveMultipleRecords("account", "?$select=name", 5),
    configure: (responses: WebApiResponses, source: string) => {
      const result = { entities: [{ name: source }], nextLink: "?page=2" };
      responses.retrieveMultipleRecords("account", "?$select=name", 5).resolves(result);
      return result;
    },
  },
  {
    method: "updateRecord",
    args: ["account", "123", { name: "Updated" }],
    invoke: (api: Xrm.WebApiOffline) => api.updateRecord("account", "123", { name: "Updated" }),
    configure: (responses: WebApiResponses, source: string) => {
      const result = { entityType: "account", id: source };
      responses.updateRecord("account", "123", { name: "Updated" }).resolves(result);
      return result;
    },
  },
];

describe("Web API", () => {
  let clientContext: ClientContextMock;
  let offlineApi: WebApiOfflineMock;
  let onlineApi: WebApiOnlineMock;
  let webApi: WebApiMock;

  beforeEach(() => {
    clientContext = new ClientContextMock("Web", "Online");

    offlineApi = new WebApiOfflineMock();
    onlineApi = new WebApiOnlineMock(offlineApi);
    webApi = new WebApiMock(clientContext, onlineApi, offlineApi);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should exist", () => {
    expect(webApi).toBeDefined();
  });

  it("uses the configured offline tables in both Web API clients", () => {
    expect(offlineApi.isAvailableOffline("account")).toBe(false);
    offlineApi.offlineEntities.push("account");
    expect(webApi.offline.isAvailableOffline("account")).toBe(true);
    expect(webApi.online.isAvailableOffline("account")).toBe(true);
    expect(webApi.online.isAvailableOffline("contact")).toBe(false);
  });

  it("uses the same offline profile through the root alias in either client state", () => {
    offlineApi.offlineEntities.push("account");
    for (const state of ["Online", "Offline"] as Xrm.ClientState[]) {
      clientContext.clientState = state;
      expect(webApi.isAvailableOffline("account")).toBe(true);
      expect(webApi.isAvailableOffline("contact")).toBe(false);
    }
    offlineApi.offlineEntities.length = 0;
    expect(webApi.isAvailableOffline("account")).toBe(false);
  });

  describe.each(operations)("$method routing", ({ method, args, invoke, configure }) => {
    it.each<Xrm.ClientState>(["Online", "Offline"])("follows current state starting %s and preserves explicit clients", async initialState => {
      const onlineResponses = new WebApiResponses();
      const offlineResponses = new WebApiResponses();
      const onlineResult = configure(onlineResponses, "online-result");
      const offlineResult = configure(offlineResponses, "offline-result");
      // The online wrapper delegates CRUD to its supplied transport.
      const offline = new WebApiOfflineMock(["account"], offlineResponses);
      const online = new WebApiOnlineMock(new WebApiOfflineMock([], onlineResponses));
      const client = new ClientContextMock("Mobile", initialState);
      const api = new WebApiMock(client, online, offline);
      const otherState: Xrm.ClientState = initialState === "Online" ? "Offline" : "Online";
      let onlineCalls = 0;
      let offlineCalls = 0;
      const call = { method, args };

      for (const state of [initialState, otherState, initialState]) {
        client.clientState = state;
        expect(await invoke(api)).toEqual(state === "Online" ? onlineResult : offlineResult);
        if (state === "Online") onlineCalls++; else offlineCalls++;
        expect(onlineResponses.calls).toEqual(Array(onlineCalls).fill(call));
        expect(offlineResponses.calls).toEqual(Array(offlineCalls).fill(call));
      }

      client.clientState = "Offline";
      expect(await invoke(api.online)).toEqual(onlineResult);
      client.clientState = "Online";
      expect(await invoke(api.offline)).toEqual(offlineResult);
      expect(onlineResponses.calls).toEqual(Array(onlineCalls + 1).fill(call));
      expect(offlineResponses.calls).toEqual(Array(offlineCalls + 1).fill(call));
    });
  });

  it("should call online.createRecord when it's online", () => {
    const spy = jest.spyOn(onlineApi, "createRecord");
    expect(() => webApi.createRecord("", "")).toThrow();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("should call online.deleteRecord when it's online", () => {
    const spy = jest.spyOn(onlineApi, "deleteRecord");
    expect(() => webApi.deleteRecord("", "")).toThrow();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("should call online.retrieveRecord when it's online", () => {
    const spy = jest.spyOn(onlineApi, "retrieveRecord");
    expect(() => webApi.retrieveRecord("", "", "")).toThrow();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("should call online.retrieveMultipleRecords when it's online", () => {
    const spy = jest.spyOn(onlineApi, "retrieveMultipleRecords");
    expect(() => webApi.retrieveMultipleRecords("")).toThrow();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("should call online.updateRecord when it's online", () => {
    const spy = jest.spyOn(onlineApi, "updateRecord");
    expect(() => webApi.updateRecord("", "", "")).toThrow();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  describe("online", () => {
    it("should throw for execute", () => {
      expect(() => onlineApi.execute(null)).toThrow();
    });

    it("should throw for executeMultiple", () => {
      expect(() => onlineApi.executeMultiple(null)).toThrow();
    });
  });
});
