import { describe, expect, it } from "vitest";
import { htmlToText } from "../../shared/templates/kk-common/kk-text.js";

describe("kk-text htmlToText", () => {
  it("puts a space between block tags", () => {
    expect(
      htmlToText("<p>Et</p><p>To</p><ul><li>Tre</li><li>Fire</li></ul>"),
    ).toBe("Et To Tre Fire");
    expect(htmlToText("<h2>Titel</h2><div>Tekst</div>")).toBe("Titel Tekst");
  });

  it("puts a space at a br", () => {
    expect(htmlToText("Linje et<br>linje to<br/>linje tre")).toBe(
      "Linje et linje to linje tre",
    );
  });

  it("decodes entities and collapses non-breaking spaces", () => {
    expect(htmlToText("<p>Rock&nbsp;&nbsp;&amp; roll &lt;live&gt;</p>")).toBe(
      "Rock & roll <live>",
    );
  });

  it("drops script content, img and markup but keeps link text", () => {
    const out = htmlToText(
      '<p>Hej <strong>alle</strong></p><script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">klik</a>',
    );
    expect(out).toBe("Hej alle klik");
  });

  it("returns an empty string for empty input", () => {
    expect(htmlToText("")).toBe("");
    expect(htmlToText(undefined)).toBe("");
    expect(htmlToText(null)).toBe("");
  });
});
