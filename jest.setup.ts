import "@testing-library/jest-dom";
import { TextEncoder, TextDecoder } from "node:util";
import type { ReactNode } from "react";
import { getAppConfig } from "./src/config/initiative";

type MockFooterLink = {
  label: string;
  ariaLabel: string;
  href: string;
  onClick?: () => void;
};

type MockFooterPostLoginProps = {
  companyLink?: { ariaLabel: string; href: string; onClick?: () => void };
  links?: MockFooterLink[];
};

type MockFooterLegalProps = { content?: ReactNode };

// Load the real icons used by the catalog without evaluating the entire icon barrel.
jest.mock("@mui/icons-material", () => ({
  ChevronLeft: jest.requireActual("@mui/icons-material/ChevronLeft").default,
  ChevronRight: jest.requireActual("@mui/icons-material/ChevronRight").default,
  Store: jest.requireActual("@mui/icons-material/Store").default,
  Devices: jest.requireActual("@mui/icons-material/Devices").default,
}));

jest.mock("@pagopa/mui-italia", () => {
  const React = jest.requireActual("react");
  const { createTheme } = jest.requireActual("@mui/material/styles");

  return {
    theme: createTheme(),
    ButtonNaked: jest.requireActual("@pagopa/mui-italia/components/ButtonNaked").ButtonNaked,
    MIIconButton: jest.requireActual("@mui/material/IconButton").default,
    HeaderAccount: () => React.createElement("header"),
    FooterPostLogin: (props: MockFooterPostLoginProps) => React.createElement(
      "footer",
      null,
      React.createElement("a", {
        href: props.companyLink?.href,
        "aria-label": props.companyLink?.ariaLabel,
        onClick: props.companyLink?.onClick,
      }, props.companyLink?.ariaLabel),
      ...(props.links ?? []).map((link: MockFooterLink) => React.createElement("a", {
        key: link.label,
        href: link.href,
        "aria-label": link.ariaLabel,
        onClick: link.onClick,
      }, link.label)),
    ),
    FooterLegal: (props: MockFooterLegalProps) => React.createElement("footer", null, props.content),
  };
});

Object.assign(globalThis, {
  TextEncoder,
  TextDecoder,
  __APP_CONFIG__: getAppConfig("bonusdecoder", true),
});

Object.defineProperty(window, "scrollTo", { writable: true, value: jest.fn() });
