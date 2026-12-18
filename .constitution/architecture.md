# Architecture

xrm-mock simulates the Client API in memory. Keep the library free of runtime dependencies and Dataverse calls.

- [Mocks](../src/xrm-mock/) own API behaviour and state. [Generators](../src/xrm-mock-generator/) construct and connect them. For example, the generator registers an attribute and its controls. The attribute owns its value, dirty flag and change handlers.
- [XrmMockGenerator.initialise()](../src/xrm-mock-generator/xrm-mock-generator.ts) installs a fresh global `Xrm`. Keep responses and call history isolated across initialisations. Legacy `Xrm.Page` and the form context share the same data and UI.
- Reuse [MockResponse](../src/xrm-mock/async/mockresponse.ts) for queued and fallback outcomes and [XrmPromiseMock](../src/xrm-mock/async/xrmpromise/xrmpromise.mock.ts) for Xrm promise callbacks. Preserve when calls are recorded and whether failures throw or reject.
- [src/index.ts](../src/index.ts) exposes the [mock exports](../src/xrm-mock/index.ts) and generator API. Preserve CommonJS, declarations and the AMD bundle.
