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
exports.StageChangeEventContextMock = void 0;
var stagechangeeventarguments_mock_1 = require("../stagechangeeventarguments/stagechangeeventarguments.mock");
var stageeventcontext_mock_1 = require("../stageeventcontext.mock");
var StageChangeEventContextMock = /** @class */ (function (_super) {
    __extends(StageChangeEventContextMock, _super);
    function StageChangeEventContextMock(eventContext, eventArgs) {
        if (eventArgs === void 0) { eventArgs = new stagechangeeventarguments_mock_1.StageChangeEventArgumentsMock(); }
        return _super.call(this, eventContext, eventArgs) || this;
    }
    return StageChangeEventContextMock;
}(stageeventcontext_mock_1.StageEventContextMock));
exports.StageChangeEventContextMock = StageChangeEventContextMock;
//# sourceMappingURL=stagechangeeventcontext.mock.js.map