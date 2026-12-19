# Committed field values (#127)

Use the same committed value for dirty checks, refresh and submission. Event ownership across initialisations stays in #113.

- [x] AC1. Given a field containing A, writing A or reverting B to A leaves the field, entity and form clean. Saving B changes the committed value only on success. `AttributeMock` compares dates and lookup arrays by value. The [dirty flag tests](../test/data/dirty.test.ts) reproduced stale flags after a revert, an equal copy or a synchronous save. They now pass, including copying the flag and editing a date after an explicit override.
- [x] AC2. Given a refresh response that changes a field, `DataMock` raises its OnChange once with the field and form. Equal values and ordinary edits stay silent. Explicit `fireOnChange()` still works. The [refresh tests](../test/data/refresh.test.ts) initially observed only OnLoad. All eleven pass, including the single OnLoad after a refresh that saves first.
- [x] AC3. Given a mix of submit modes, `EntityMock.getDataXml()` includes changed `dirty` and all `always` table columns. Escape text and omit `never` and non-table values. Reading the XML leaves the edits pending. The [submission tests](../test/data/dataxml.test.ts) and [entity tests](../test/page/entity/entity.mock.test.ts) now pass after reproducing the missing XML, an unsent value being saved and a lookup throwing during serialization.

The mock uses empty elements for cleared values, UTC ISO timestamps for dates and `typename` with the record ID for lookups. Party lists contain one `activityparty` per record.
