# Configurable device outcomes (#146)

Keep all device operations in memory. DeviceMock owns a typed response queue per
operation and one ordered, discriminated call history. Use MockResponse and
XrmPromiseMock, recording calls when the delayed operation completes, including
failures. Reserve queued outcomes when invoked so concurrent requests keep order.
Keep Xrm.Device signatures, optional settings and caller-supplied stubs compatible.

Examples and verification:

- [x] Given each unconfigured operation, invoking it returns a promise which
  rejects with an operation-specific configuration error, without device access.
- [x] Given file, barcode and position fixtures, all six methods return those
  exact results; image/file settings and call order are available for assertions.
- [x] Given queued success, denial and cancellation outcomes, callbacks and await
  observe them in registration order before the persistent fallback. An empty
  file selection can be explicitly seeded; do not invent platform error codes.
- [x] Given reset responses or a fresh initialisation, no old outcomes are reused;
  new histories are empty and retained instances continue independently.
- [x] Given caller-supplied Xrm.Device implementations or replaced method stubs,
  retain their identity and behaviour. Exercise declarations in the strict
  consumer and verify both package formats.

No open platform questions: results and options follow the supported Xrm types.
The unconfigured rejection is a documented mock policy, not a simulated hardware
error. A wrong implementation that consumes queues at completion, invents a
successful capture, or keeps static queues is caught by the concurrency, missing
response and reinitialisation assertions respectively.

Evidence: before implementation, the focused Jest command for
`test/device/device.mock.test.ts` failed six missing-response tests, then 17 tests
with the expected synchronous `Not implemented.` exception. The injected-stub
characterisation passed before and after. The strict consumer first reported six
missing response properties, two missing history properties and two incorrectly
required arguments. After implementation the identical checks pass (18 Jest
tests); consumer compilation now exercises all results and narrowed call tuples.
Re-read #146 and the architecture, coding style and verification guidance: state
stays in DeviceMock, existing response/promise helpers are reused and settings
derive from Xrm signatures. This is a small additive minor release; the changed
unconfigured failure timing is explicitly documented above and in the README.
