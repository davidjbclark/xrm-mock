# Inspect form notifications (#59)

Expose a snapshot through `XrmMockGenerator.getFormNotifications()`. Keep `UiMock` as the source of truth. Control notifications and call history are separate.

- [x] AC1. Read an empty list on a fresh form. After setting two messages, see both IDs, levels and messages in display order, newest first (#167). A duplicate ID leaves the first message intact.
- [x] AC2. Clearing a message changes subsequent reads only. Editing a snapshot cannot change the form. Reinitialising starts empty.
- [x] AC3. A strict package consumer can read a second notification without a cast.

The [runtime tests](../test/xrm-mock-generator/form-notifications.test.ts) initially found no getter. The [consumer](../test/consumer/consumer.ts) reported TS2339. Both now pass, along with all 387 tests in the build.

For #167, the runtime tests first reproduced oldest-first results for two messages and for a message added after clearing the newest. Both the snapshot and `UiMock.formNotifications` must follow display order. Clearing, duplicate-ID rejection and snapshot isolation retain their existing behavior.
