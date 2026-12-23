"use strict";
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
exports.SidePanesMock = void 0;
var xrmpromise_mock_1 = require("../async/xrmpromise/xrmpromise.mock");
var appsidepane_mock_1 = require("./appsidepane.mock");
var SidePanesMock = /** @class */ (function () {
    function SidePanesMock() {
        this.state = 0;
        this.panes = [];
        this.nextId = 0;
    }
    SidePanesMock.prototype.createPane = function (paneOptions) {
        var _this = this;
        if (paneOptions === void 0) { paneOptions = {}; }
        return xrmpromise_mock_1.XrmPromiseMock.delay(function () {
            var paneId = paneOptions.paneId;
            if (paneId === undefined) {
                do {
                    paneId = "xrm-mock-pane-" + ++_this.nextId;
                } while (_this.getPane(paneId));
            }
            if (_this.getPane(paneId)) {
                throw new Error("Side pane '" + paneId + "' already exists.");
            }
            var pane = new appsidepane_mock_1.AppSidePaneMock(__assign(__assign({}, paneOptions), { paneId: paneId }), function (selected) {
                if (_this.panes.indexOf(selected) < 0)
                    return;
                _this.selectedPane = selected;
                _this.state = 1;
            }, function (closed) {
                _this.panes = _this.panes.filter(function (current) { return current !== closed; });
                if (_this.selectedPane === closed) {
                    _this.selectedPane = undefined;
                    _this.state = 0;
                }
            });
            _this.panes.push(pane);
            if (paneOptions.isSelected !== false)
                pane.select();
            return pane;
        });
    };
    SidePanesMock.prototype.getAllPanes = function () {
        return this.panes.slice();
    };
    SidePanesMock.prototype.getPane = function (panelId) {
        return this.panes.find(function (pane) { return pane.paneId === panelId; });
    };
    // Preserve the upstream signature; an empty collection has no selected pane at runtime.
    SidePanesMock.prototype.getSelectedPane = function () {
        return this.selectedPane;
    };
    return SidePanesMock;
}());
exports.SidePanesMock = SidePanesMock;
//# sourceMappingURL=sidePanes.mock.js.map