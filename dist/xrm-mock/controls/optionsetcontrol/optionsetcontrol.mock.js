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
exports.OptionSetControlMock = exports.ChoiceControlMock = void 0;
var standardcontrol_mock_1 = require("../standardcontrol/standardcontrol.mock");
var ChoiceControlMock = /** @class */ (function (_super) {
    __extends(ChoiceControlMock, _super);
    function ChoiceControlMock() {
        return _super !== null && _super.apply(this, arguments) || this;
    }
    ChoiceControlMock.prototype.addOption = function (option, index) {
        index = index || index === 0
            ? index
            : this.options.length;
        this.options.splice(index, 0, option);
    };
    ChoiceControlMock.prototype.clearOptions = function () {
        var length = this.options.length;
        if (length) {
            this.options.splice(0, length);
        }
    };
    ChoiceControlMock.prototype.removeOption = function (value) {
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
    ChoiceControlMock.prototype.getOptions = function () {
        return this.options;
    };
    return ChoiceControlMock;
}(standardcontrol_mock_1.StandardControlMock));
exports.ChoiceControlMock = ChoiceControlMock;
var OptionSetControlMock = /** @class */ (function (_super) {
    __extends(OptionSetControlMock, _super);
    function OptionSetControlMock(components) {
        var _this = _super.call(this, __assign(__assign({}, components), { controlType: "optionset" })) || this;
        _this.options = components.options || [];
        return _this;
    }
    return OptionSetControlMock;
}(ChoiceControlMock));
exports.OptionSetControlMock = OptionSetControlMock;
//# sourceMappingURL=optionsetcontrol.mock.js.map