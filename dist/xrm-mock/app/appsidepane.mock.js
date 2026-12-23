"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppSidePaneMock = void 0;
var xrmpromise_mock_1 = require("../async/xrmpromise/xrmpromise.mock");
var AppSidePaneMock = /** @class */ (function () {
    function AppSidePaneMock(options, onSelect, onClose) {
        if (options === void 0) { options = {}; }
        var _a;
        this.onSelect = onSelect;
        this.onClose = onClose;
        this.navigationCalls = [];
        this.closed = false;
        this.paneId = options.paneId;
        this.title = options.title;
        this.canClose = options.canClose;
        this.imageSrc = options.imageSrc;
        this.hideHeader = (_a = options.hideHeader) !== null && _a !== void 0 ? _a : false;
        this.width = options.width;
        this.hidden = options.hidden;
        this.alwaysRender = options.alwaysRender;
        this.keepBadgeOnSelect = options.keepBadgeOnSelect;
    }
    AppSidePaneMock.prototype.select = function () {
        var _a;
        if (!this.closed)
            (_a = this.onSelect) === null || _a === void 0 ? void 0 : _a.call(this, this);
    };
    AppSidePaneMock.prototype.close = function () {
        var _a;
        if (this.closed)
            return;
        this.closed = true;
        (_a = this.onClose) === null || _a === void 0 ? void 0 : _a.call(this, this);
    };
    AppSidePaneMock.prototype.navigate = function (pageInput, navigationOptions) {
        var _this = this;
        return xrmpromise_mock_1.XrmPromiseMock.delayVoid(function () {
            if (_this.closed)
                throw new Error("Cannot navigate a closed side pane.");
            _this.navigationCalls.push({ pageInput: pageInput, navigationOptions: navigationOptions });
        });
    };
    return AppSidePaneMock;
}());
exports.AppSidePaneMock = AppSidePaneMock;
//# sourceMappingURL=appsidepane.mock.js.map