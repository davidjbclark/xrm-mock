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
exports.StageSelectedEventContextMock = void 0;
var stageselectedeventarguments_mock_1 = require("../stageselectedeventarguments/stageselectedeventarguments.mock");
var stageeventcontext_mock_1 = require("../stageeventcontext.mock");
var StageSelectedEventContextMock = /** @class */ (function (_super) {
    __extends(StageSelectedEventContextMock, _super);
    function StageSelectedEventContextMock(eventContext, eventArgs) {
        if (eventArgs === void 0) { eventArgs = new stageselectedeventarguments_mock_1.StageSelectedEventArgumentsMock(); }
        return _super.call(this, eventContext, eventArgs) || this;
    }
    return StageSelectedEventContextMock;
}(stageeventcontext_mock_1.StageEventContextMock));
exports.StageSelectedEventContextMock = StageSelectedEventContextMock;
//# sourceMappingURL=stageselectedeventcontext.mock.js.map