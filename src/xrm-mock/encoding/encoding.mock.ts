import { htmlEntities } from "./html-entities";

// HTML's numeric character references retain the Windows-1252 replacements.
const numericReplacements: Readonly<Record<number, number>> = {
  128: 8364, 130: 8218, 131: 402, 132: 8222, 133: 8230, 134: 8224, 135: 8225,
  136: 710, 137: 8240, 138: 352, 139: 8249, 140: 338, 142: 381,
  145: 8216, 146: 8217, 147: 8220, 148: 8221, 149: 8226, 150: 8211, 151: 8212,
  152: 732, 153: 8482, 154: 353, 155: 8250, 156: 339, 158: 382, 159: 376,
};

export class EncodingMock implements Xrm.Encoding {
  public xmlAttributeEncode(arg: string): string {
    return this.encodeAttributeWhitespace(this.xmlEncode(arg));
  }

  public xmlEncode(arg: string): string {
    return this.encode(arg, "&apos;");
  }

  public htmlAttributeEncode(arg: string): string {
    return this.encodeAttributeWhitespace(this.htmlEncode(arg));
  }

  public htmlDecode(arg: string): string {
    return arg.replace(/&(#(?:[xX][0-9a-fA-F]+|[0-9]+);?|[a-zA-Z][a-zA-Z0-9]*;?)/g,
      (reference: string, name: string): string => {
        if (name.charAt(0) === "#") {
          const hexadecimal = name.charAt(1).toLowerCase() === "x";
          let codePoint = parseInt(name.slice(hexadecimal ? 2 : 1), hexadecimal ? 16 : 10);
          if (codePoint === 0 || codePoint > 0x10FFFF || (codePoint >= 0xD800 && codePoint <= 0xDFFF)) {
            return "\uFFFD";
          }
          codePoint = numericReplacements[codePoint] || codePoint;
          if (codePoint <= 0xFFFF) return String.fromCharCode(codePoint);
          codePoint -= 0x10000;
          return String.fromCharCode(0xD800 + (codePoint >> 10), 0xDC00 + (codePoint & 0x3FF));
        }

        // Longest matching name, including legacy names without a semicolon.
        // The longest HTML name has 32 characters including its semicolon.
        for (let length = Math.min(name.length, 32); length > 0; length--) {
          const prefix = name.slice(0, length);
          if (Object.prototype.hasOwnProperty.call(htmlEntities, prefix)) {
            return htmlEntities[prefix] + name.slice(length);
          }
        }
        return reference;
      });
  }

  public htmlEncode(arg: string): string {
    return this.encode(arg, "&#39;");
  }

  private encode(arg: string, apostrophe: string): string {
    const replacements: Record<string, string> = {
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": apostrophe,
    };
    return arg.replace(/[&<>"']/g, (character: string): string => replacements[character]);
  }

  private encodeAttributeWhitespace(arg: string): string {
    return arg.replace(/[\t\n\r]/g, (character: string): string => "&#" + character.charCodeAt(0) + ";");
  }
}
