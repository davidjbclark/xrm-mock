import { EncodingMock, XrmMockGenerator, XrmStaticMock } from "../../src";

describe.each(["exported class", "generated Xrm"])("Encoding through %s", (surface) => {
  let encoding: Xrm.Encoding;

  beforeEach(() => {
    XrmMockGenerator.initialise();
    encoding = surface === "exported class" ? new EncodingMock() : Xrm.Encoding;
  });

  const input = "&<>\"' café 日本語 😀";
  const html = "&amp;&lt;&gt;&quot;&#39; café 日本語 😀";
  const xml = "&amp;&lt;&gt;&quot;&apos; café 日本語 😀";

  it.each([
    ["htmlEncode", input, html],
    ["htmlAttributeEncode", input, html],
    ["xmlEncode", input, xml],
    ["xmlAttributeEncode", input, xml],
    ["htmlEncode", "&lt; &amp; &#39;", "&amp;lt; &amp;amp; &amp;#39;"],
    ["htmlAttributeEncode", "&lt; &amp; &#39;", "&amp;lt; &amp;amp; &amp;#39;"],
    ["xmlEncode", "&lt; &amp; &#39;", "&amp;lt; &amp;amp; &amp;#39;"],
    ["xmlAttributeEncode", "&lt; &amp; &#39;", "&amp;lt; &amp;amp; &amp;#39;"],
    ["htmlEncode", "a\tb\nc\rd", "a\tb\nc\rd"],
    ["xmlEncode", "a\tb\nc\rd", "a\tb\nc\rd"],
    ["htmlAttributeEncode", "a\tb\nc\rd", "a&#9;b&#10;c&#13;d"],
    ["xmlAttributeEncode", "a\tb\nc\rd", "a&#9;b&#10;c&#13;d"],
    ["htmlEncode", "", ""],
    ["htmlAttributeEncode", "", ""],
    ["xmlEncode", "", ""],
    ["xmlAttributeEncode", "", ""],
  ] as const)("%s encodes %j to the expected string", (method, value, expected) => {
    expect(encoding[method](value)).toBe(expected);
  });

  it.each([
    [html, input],
    [xml, input],
    ["&copy; &nbsp; &eacute; &NotEqualTilde; &Afr;", "© \u00a0 é \u2242\u0338 𝔄"],
    ["&#38;&#60;&#62;&#34;&#39; &#233; &#128512;", "&<>\"' é 😀"],
    ["&#x26;&#X3c;&#x3E;&#x22;&#x27; &#xE9; &#x1F600;", "&<>\"' é 😀"],
    ["&amp;lt; &amp;#39;", "&lt; &#39;"],
    ["<b>café</b> &unknown; &constructor; &toString; &#xZZ; &#; &", "<b>café</b> &unknown; &constructor; &toString; &#xZZ; &#; &"],
    ["&notin; &notit; &amp text &#65 text &#x41!", "∉ ¬it; & text A text A!"],
    ["&#0; &#xD800; &#1114112; &#x80; &#x9F;", "\ufffd \ufffd \ufffd € Ÿ"],
    ["", ""],
  ])("htmlDecode independently decodes %j", (value, expected) => {
    expect(encoding.htmlDecode(value)).toBe(expected);
  });

  it.each(["htmlEncode", "htmlAttributeEncode", "xmlEncode", "xmlAttributeEncode"] as const)(
    "round trips %s once without parsing markup", (method) => {
      const value = "<label title=\"café & '日本語'\">😀\t\n\r &amp;</label>";
      expect(encoding.htmlDecode(encoding[method](value))).toBe(value);
    });
});

describe("Encoding ownership", () => {
  beforeEach(() => {
    XrmMockGenerator.initialise();
  });

  it("provides an independent encoding mock on every initialization in Node", () => {
    const original = Xrm.Encoding;
    const next = XrmMockGenerator.initialise();
    expect(typeof document).toBe("undefined");
    expect(next.Encoding).toBeInstanceOf(EncodingMock);
    expect(next.Encoding).not.toBe(original);
    expect(Xrm.Encoding).toBe(next.Encoding);
  });

  it("preserves an explicitly supplied implementation on directly constructed mocks", () => {
    const injected: Xrm.Encoding = {
      htmlEncode: value => "html:" + value,
      htmlAttributeEncode: value => "htmlAttribute:" + value,
      htmlDecode: value => "decoded:" + value,
      xmlEncode: value => "xml:" + value,
      xmlAttributeEncode: value => "xmlAttribute:" + value,
    };
    const mock = new XrmStaticMock({ encoding: injected });
    expect(mock.Encoding).toBe(injected);
    expect(mock.Encoding.htmlEncode("label")).toBe("html:label");
  });
});
