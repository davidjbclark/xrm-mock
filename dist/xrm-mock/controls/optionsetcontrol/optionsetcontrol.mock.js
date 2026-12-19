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
Object.defineProperty(exports, "__esModule", { value: true });
exports.OptionSetControlMock = void 0;
var standardcontrol_mock_1 = require("../standardcontrol/standardcontrol.mock");
var OptionSetControlMock = /** @class */ (function (_super) {
    __extends(OptionSetControlMock, _super);
    function OptionSetControlMock(components) {
        var _this = _super.call(this, OptionSetControlMock.defaultComponents(components)) || this;
        _this.options = components.options || [];
        return _this;
    }
    OptionSetControlMock.defaultComponents = function (components) {
        components.controlType = "optionset";
        return components;
    };
    OptionSetControlMock.prototype.addOption = function (option, index) {
        index = index || index === 0
            ? index
            : this.options.length;
        this.options.splice(index, 0, option);
    };
    OptionSetControlMock.prototype.clearOptions = function () {
        var length = this.options.length;
        if (length) {
            this.options.splice(0, length);
        }
    };
    OptionSetControlMock.prototype.removeOption = function (value) {
        var _a;
        for (var _i = 0, _b = [this.options, (_a = this.attribute) === null || _a === void 0 ? void 0 : _a.options]; _i < _b.length; _i++) {
            var options = _b[_i];
            if (!options)
                continue;
            var index = options.findIndex(function (option) { return option.value === value; });
            if (index >= 0)
                options.splice(index, 1);
        }
    };
    OptionSetControlMock.prototype.getOptions = function () {
        return this.options;
    };
    return OptionSetControlMock;
}(standardcontrol_mock_1.StandardControlMock));
exports.OptionSetControlMock = OptionSetControlMock;
//# sourceMappingURL=optionsetcontrol.mock.js.map