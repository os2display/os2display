import React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  CalendarIcon,
  DocumentIcon,
  GlobeIcon,
  MapPinIcon,
  TagIcon,
  pickIcon,
} from "../../shared/templates/kk-common/kk-icons.jsx";

afterEach(cleanup);

const names = ["calendar", "document", "globe", "map-pin", "tag"];

const generic = Object.fromEntries(
  names.map((n) => [`./icons/generic/${n}.svg`, `generic-${n}`]),
);

describe("kk-icons pickIcon", () => {
  it("prefers the brand icon when present", () => {
    const brand = { "./icons/kk/globe.svg": "brand-globe" };
    expect(pickIcon(brand, generic, "globe")).toBe("brand-globe");
  });

  it("falls back to the generic icon when the brand icon is absent", () => {
    const brand = { "./icons/kk/globe.svg": "brand-globe" };
    expect(pickIcon(brand, generic, "tag")).toBe("generic-tag");
  });

  it("resolves all five names with an empty brand set", () => {
    for (const n of names) {
      expect(pickIcon({}, generic, n)).toBe(`generic-${n}`);
    }
  });

  it("exports every icon as a defined value", () => {
    for (const icon of [
      CalendarIcon,
      DocumentIcon,
      GlobeIcon,
      MapPinIcon,
      TagIcon,
    ]) {
      expect(icon).toBeTruthy();
    }
  });

  it("renders an icon as an svg element", () => {
    const { container } = render(<GlobeIcon />);
    expect(container.querySelector("svg")).not.toBeNull();
  });
});
