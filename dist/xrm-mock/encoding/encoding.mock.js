"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EncodingMock = void 0;
var html_entities_1 = require("./html-entities");
// HTML's numeric character references retain the Windows-1252 replacements.
var numericReplacements = {
    128: 8364, 130: 8218, 131: 402, 132: 8222, 133: 8230, 134: 8224, 135: 8225,
    136: 710, 137: 8240, 138: 352, 139: 8249, 140: 338, 142: 381,
    145: 8216, 146: 8217, 147: 8220, 148: 8221, 149: 8226, 150: 8211, 151: 8212,
    152: 732, 153: 8482, 154: 353, 155: 8250, 156: 339, 158: 382, 159: 376,
};
var EncodingMock = /** @class */ (function () {
    function EncodingMock() {
    }
    EncodingMock.prototype.xmlAttributeEncode = function (arg) {
        return this.encodeAttributeWhitespace(this.xmlEncode(arg));
    };
    EncodingMock.prototype.xmlEncode = function (arg) {
        return this.encode(arg, "&apos;");
    };
    EncodingMock.prototype.htmlAttributeEncode = function (arg) {
        return this.encodeAttributeWhitespace(this.htmlEncode(arg));
    };
    EncodingMock.prototype.htmlDecode = function (arg) {
        return arg.replace(/&(#(?:[xX][0-9a-fA-F]+|[0-9]+);?|[a-zA-Z][a-zA-Z0-9]*;?)/g, function (reference, name) {
            if (name.charAt(0) === "#") {
                var hexadecimal = name.charAt(1).toLowerCase() === "x";
                var codePoint = parseInt(name.slice(hexadecimal ? 2 : 1), hexadecimal ? 16 : 10);
                if (codePoint === 0 || codePoint > 0x10FFFF || (codePoint >= 0xD800 && codePoint <= 0xDFFF)) {
                    return "\uFFFD";
                }
                codePoint = numericReplacements[codePoint] || codePoint;
                if (codePoint <= 0xFFFF)
                    return String.fromCharCode(codePoint);
                codePoint -= 0x10000;
                return String.fromCharCode(0xD800 + (codePoint >> 10), 0xDC00 + (codePoint & 0x3FF));
            }
            // Longest matching name, including legacy names without a semicolon.
            // The longest HTML name has 32 characters including its semicolon.
            for (var length_1 = Math.min(name.length, 32); length_1 > 0; length_1--) {
                var prefix = name.slice(0, length_1);
                if (Object.prototype.hasOwnProperty.call(html_entities_1.htmlEntities, prefix)) {
                    return html_entities_1.htmlEntities[prefix] + name.slice(length_1);
                }
            }
            return reference;
        });
    };
    EncodingMock.prototype.htmlEncode = function (arg) {
        return this.encode(arg, "&#39;");
    };
    EncodingMock.prototype.encode = function (arg, apostrophe) {
        var replacements = {
            "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": apostrophe,
        };
        return arg.replace(/[&<>"']/g, function (character) { return replacements[character]; });
    };
    EncodingMock.prototype.encodeAttributeWhitespace = function (arg) {
        return arg.replace(/[\t\n\r]/g, function (character) { return "&#" + character.charCodeAt(0) + ";"; });
    };
    return EncodingMock;
}());
exports.EncodingMock = EncodingMock;
//# sourceMappingURL=encoding.mock.js.map