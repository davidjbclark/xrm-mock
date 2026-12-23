# Configurable device outcomes (#146)

Keep all device operations in memory. DeviceMock owns a typed response queue per
operation and one ordered, discriminated call history. Use MockResponse and
XrmPromiseMock, recording calls when the delayed operation completes, including
failures. Reserve queued outcomes when invoked so concurrent requests keep order.
Keep Xrm.Device signatures, optional settings and caller-supplied stubs compatible.

Examples and verification:

- [ ] Given each unconfigured operation, invoking it returns a promise which
  rejects with an operation-specific configuration error, without device access.
- [ ] Given file, barcode and position fixtures, all six methods return those
  exact results; image/file settings and call order are available for assertions.
- [ ] Given queued success, denial and cancellation outcomes, callbacks and await
  observe them in registration order before the persistent fallback. An empty
  file selection can be explicitly seeded; do not invent platform error codes.
- [ ] Given reset responses or a fresh initialisation, no old outcomes are reused;
  new histories are empty and retained instances continue independently.
- [ ] Given caller-supplied Xrm.Device implementations or replaced method stubs,
  retain their identity and behaviour. Exercise declarations in the strict
  consumer and verify both package formats.

No open platform questions: results and options follow the supported Xrm types.
The unconfigured rejection is a documented mock policy, not a simulated hardware
error. A wrong implementation that consumes queues at completion, invents a
successful capture, or keeps static queues is caught by the concurrency, missing
response and reinitialisation assertions respectively.
