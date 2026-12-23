"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormItemMock = void 0;
var FormItemMock = /** @class */ (function () {
    function FormItemMock(components) {
        this.navigateCalls = 0;
        this.visible = true;
        this.id = components.id;
        this.label = components.label;
        this.formType = components.formType;
        this.currentItem = components.currentItem;
    }
    FormItemMock.prototype.getId = function () {
        return this.id;
    };
    FormItemMock.prototype.getLabel = function () {
        return this.label;
    };
    FormItemMock.prototype.navigate = function () {
        this.navigateCalls++;
    };
    FormItemMock.prototype.getVisible = function () {
        return this.visible;
    };
    FormItemMock.prototype.setVisible = function (value) {
        this.visible = value;
        return this.visible;
    };
    return FormItemMock;
}());
exports.FormItemMock = FormItemMock;
//# sourceMappingURL=formitem.mock.js.map