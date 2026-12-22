"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MultiSelectOptionSetControlMock = void 0;
var optionsetcontrol_mock_1 = require("../optionsetcontrol/optionsetcontrol.mock");
var MultiSelectOptionSetControlMock = /** @class */ (function (_super) {
    __extends(MultiSelectOptionSetControlMock, _super);
    function MultiSelectOptionSetControlMock(components) {
        var _a;
        // XrmEnum.StandardControlType includes this value, but Controls.ControlType omits it.
        var _this = _super.call(this, __assign(__assign({}, components), { controlType: "multiselectoptionset" })) || this;
        _this.options = ((_a = components.options) !== null && _a !== void 0 ? _a : _this.attribute.getOptions()).slice();
        return _this;
    }
    return MultiSelectOptionSetControlMock;
}(optionsetcontrol_mock_1.ChoiceControlMock));
exports.MultiSelectOptionSetControlMock = MultiSelectOptionSetControlMock;
//# sourceMappingURL=multiselectoptionsetcontrol.mock.js.map