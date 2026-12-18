import { describe, expect, it } from "vitest";
import { cssUrl, httpUrl } from "../../shared/templates/kk-common/kk-url.js";

describe("kk-url cssUrl", () => {
  it("wraps an absolute url in a quoted css url()", () => {
    expect(cssUrl("https://a.b/c.jpg")).toBe('url("https://a.b/c.jpg")');
  });

  it("wraps a root-relative path in a quoted css url()", () => {
    expect(cssUrl("/fixtures/a.jpg")).toBe('url("/fixtures/a.jpg")');
  });

  it("escapes a double quote so it cannot end the string", () => {
    expect(cssUrl('https://a.b/x".jpg')).toBe('url("https://a.b/x\\".jpg")');
  });

  it("keeps parentheses inside the quoted string", () => {
    expect(cssUrl("https://a.b/x(1).jpg")).toBe('url("https://a.b/x(1).jpg")');
  });

  it("escapes a backslash", () => {
    expect(cssUrl("https://a.b/x\\y")).toBe('url("https://a.b/x\\\\y")');
  });
});

describe("kk-url httpUrl", () => {
  it("keeps https and http urls", () => {
    expect(httpUrl("https://a.b/c")).toBe("https://a.b/c");
    expect(httpUrl("http://a.b")).toBe("http://a.b");
  });

  it("keeps root-relative paths, which use the page's own scheme", () => {
    expect(httpUrl("/fixtures/template/images/a.jpg")).toBe(
      "/fixtures/template/images/a.jpg",
    );
  });

  it("trims surrounding whitespace", () => {
    expect(httpUrl("  https://a.b/c \n")).toBe("https://a.b/c");
  });

  it.each([
    ["javascript:alert(1)"],
    ["data:image/png;base64,AA"],
    ["ftp://a.b"],
    [""],
    ["not a url"],
    [null],
    [undefined],
    [42],
  ])("returns null for %j", (value) => {
    expect(httpUrl(value)).toBeNull();
  });
});
