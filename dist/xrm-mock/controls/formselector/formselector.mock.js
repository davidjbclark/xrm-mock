"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormSelectorMock = void 0;
var FormSelectorMock = /** @class */ (function () {
    function FormSelectorMock(items) {
        this.items = items;
    }
    FormSelectorMock.prototype.getCurrentItem = function () {
        // The upstream interface omits the documented null result for zero/one forms.
        if (this.items.getLength() < 2)
            return null;
        return this.items.get().filter(function (item) { return item.currentItem; })[0] || null;
    };
    return FormSelectorMock;
}());
exports.FormSelectorMock = FormSelectorMock;
//# sourceMappingURL=formselector.mock.js.map