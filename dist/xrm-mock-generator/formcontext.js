"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var entity_mock_1 = require("../xrm-mock/entity/entity.mock");
var XrmMock = require("../xrm-mock/index");
var ui_1 = require("./ui");
var FormContext = /** @class */ (function () {
    function FormContext() {
    }
    FormContext.createFormContext = function (entity, ui, process) {
        // Keep a supplied mock's handlers without taking it away from an existing form.
        var record = entity instanceof XrmMock.EntityMock && !entity_mock_1.entityData.has(entity)
            ? entity : new XrmMock.EntityMock(entity);
        return new XrmMock.FormContextMock(new XrmMock.DataMock(record, process), ui_1.default.createUi(ui));
    };
    return FormContext;
}());
exports.default = FormContext;
//# sourceMappingURL=formcontext.js.map