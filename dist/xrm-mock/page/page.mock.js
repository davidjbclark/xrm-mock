"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PageMock = void 0;
var lookup_1 = require("../formcontext/lookup");
var PageMock = /** @class */ (function () {
    function PageMock(context, formContext) {
        this.context = context;
        this.data = formContext.data;
        this.ui = formContext.ui;
    }
    PageMock.prototype.getAttribute = function (param) {
        return (0, lookup_1.getFormItem)(this.data.entity.attributes, param, !arguments.length, false);
    };
    PageMock.prototype.getControl = function (param) {
        return (0, lookup_1.getFormItem)(this.ui.controls, param, !arguments.length || param === undefined || param === null, true);
    };
    return PageMock;
}());
exports.PageMock = PageMock;
//# sourceMappingURL=page.mock.js.map