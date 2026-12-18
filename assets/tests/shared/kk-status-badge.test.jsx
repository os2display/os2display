import React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import KkStatusBadge from "../../shared/templates/kk-common/kk-status-badge.jsx";

afterEach(cleanup);

describe("KkStatusBadge", () => {
  it.each(["Udsolgt", "Få billetter", "Venteliste"])("renders %s", (status) => {
    const { container } = render(<KkStatusBadge status={status} />);
    const badge = container.querySelector("span.kk-status-badge");
    expect(badge).not.toBeNull();
    expect(badge.textContent).toBe(status);
  });

  it.each([null, undefined, "", "Aflyst"])(
    "renders nothing for %s",
    (status) => {
      const { container } = render(<KkStatusBadge status={status} />);
      expect(container.innerHTML).toBe("");
    },
  );
});
