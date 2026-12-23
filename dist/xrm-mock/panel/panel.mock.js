"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PanelMock = void 0;
var PanelMock = /** @class */ (function () {
    function PanelMock() {
        this.loadPanelCalls = [];
    }
    PanelMock.prototype.loadPanel = function (url, title) {
        this.loadPanelCalls.push({ url: url, title: title });
    };
    return PanelMock;
}());
exports.PanelMock = PanelMock;
//# sourceMappingURL=panel.mock.js.map