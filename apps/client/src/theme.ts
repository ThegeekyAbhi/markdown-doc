import {
  ActionIcon,
  Badge,
  Button,
  Checkbox,
  Chip,
  Radio,
  createTheme,
  CSSVariablesResolver,
  MantineColorsTuple,
  Portal,
  Tabs,
  Tooltip,
  v8CssVariablesResolver,
} from "@mantine/core";

// Without a target every Portal finds the shared node with a document-wide
// querySelector, and each closed tooltip and popover on a page mounts one.
const sharedPortalNode = document.createElement("div");
sharedPortalNode.setAttribute("data-portal", "true");
sharedPortalNode.setAttribute("data-mantine-shared-portal-node", "true");
document.body.appendChild(sharedPortalNode);

const blue: MantineColorsTuple = [
  "#e7f3ff",
  "#d0e4ff",
  "#a1c6fa",
  "#6ea6f6",
  "#458bf2",
  "#2b7af1",
  "#0b60d8",
  "#1b72f2",
  "#0056c1",
  "#004aac",
];

const red: MantineColorsTuple = [
  "#ffebeb",
  "#fad7d7",
  "#eeadad",
  "#e3807f",
  "#da5a59",
  "#d54241",
  "#d43535",
  "#bc2727",
  "#a82022",
  "#93151b",
];

// Neutral "ink" scale used as the primary color: near-black in light mode,
// near-white in dark mode (see primaryShade). Matches --accent in tokens.css.
const ink: MantineColorsTuple = [
  "#f7f7f7",
  "#ededed",
  "#dedede",
  "#c4c4c4",
  "#a3a3a3",
  "#7a7a7a",
  "#5c5c5c",
  "#3d3d3d",
  "#222222",
  "#111111",
];

// Warm-neutral grays (light UI chrome, borders, hovers).
const gray: MantineColorsTuple = [
  "#f7f7f5",
  "#f1f1ef",
  "#e9e9e7",
  "#dcdcd9",
  "#c8c8c5",
  "#a3a3a0",
  "#7a7a77",
  "#5f5f5c",
  "#3d3d3b",
  "#222221",
];

// Dark scale aligned with the dark tokens: dark-7 = canvas, dark-8 = chrome.
const dark: MantineColorsTuple = [
  "#f0f0f0",
  "#c9c9c9",
  "#a6a6a6",
  "#8a8a8a",
  "#3a3a3a",
  "#2c2c2c",
  "#212121",
  "#181818",
  "#141414",
  "#0f0f0f",
];

// Mantine hard-codes white text on filled primary surfaces. Our primary is
// near-white in dark mode, so primary-filled elements use the accent text token.
const ACCENT_TEXT = "var(--accent-text)";
const isPrimary = (color?: string) => !color || color === "ink";
const isFilled = (variant?: string, fallback = "filled") =>
  (variant ?? fallback) === "filled";

export const theme = createTheme({
  colors: {
    blue,
    red,
    ink,
    gray,
    dark,
  },
  primaryColor: "ink",
  primaryShade: { light: 8, dark: 1 },
  autoContrast: true,
  fontFamily: "var(--font-ui)",
  fontFamilyMonospace: "var(--font-code)",
  headings: {
    fontFamily: "var(--font-ui)",
    fontWeight: "600",
  },
  fontSizes: {
    xs: "12px",
    sm: "13px",
    md: "14px",
    lg: "16px",
    xl: "18px",
  },
  radius: {
    xs: "4px",
    sm: "6px",
    md: "8px",
    lg: "10px",
    xl: "14px",
  },
  defaultRadius: "sm",
  shadows: {
    xs: "var(--elev-sm)",
    sm: "var(--elev-sm)",
    md: "var(--elev-md)",
    lg: "var(--elev-lg)",
    xl: "var(--elev-lg)",
  },
  cursorType: "pointer",
  components: {
    Portal: Portal.extend({
      defaultProps: { target: sharedPortalNode },
    }),
    Tooltip: Tooltip.extend({
      defaultProps: {
        events: { hover: true, focus: true, touch: false },
      },
    }),
    Button: Button.extend({
      vars: (_theme, props) => ({
        root:
          isPrimary(props.color) && isFilled(props.variant)
            ? { "--button-color": ACCENT_TEXT }
            : {},
      }),
    }),
    ActionIcon: ActionIcon.extend({
      vars: (_theme, props) => ({
        root:
          isPrimary(props.color) && isFilled(props.variant)
            ? { "--ai-color": ACCENT_TEXT }
            : {},
      }),
    }),
    Checkbox: Checkbox.extend({
      vars: (_theme, props) => ({
        root: isPrimary(props.color) ? { "--checkbox-icon-color": ACCENT_TEXT } : {},
      }),
    }),
    Radio: Radio.extend({
      vars: (_theme, props) => ({
        root: isPrimary(props.color) ? { "--radio-icon-color": ACCENT_TEXT } : {},
      }),
    }),
    Chip: Chip.extend({
      vars: (_theme, props) => ({
        root:
          isPrimary(props.color) && isFilled(props.variant)
            ? { "--chip-color": ACCENT_TEXT }
            : {},
      }),
    }),
    // Size badges to their content; fit-content collapses inside table cells.
    Badge: Badge.extend({
      vars: (_theme, props) => ({
        root:
          isPrimary(props.color) && isFilled(props.variant)
            ? { "--badge-color": ACCENT_TEXT }
            : {},
      }),
      styles: (_theme, props) => ({
        root:
          props.fullWidth || props.circle
            ? {}
            : { width: "max-content", maxWidth: "100%" },
      }),
    }),
    Tabs: Tabs.extend({
      vars: (theme, props) => ({
        root: {
          ...(props.color === "dark" && {
            "--tabs-color": "var(--mantine-color-dark-default)",
          }),
        },
      }),
    }),
  },
  /***
  components: {
    ActionIcon: ActionIcon.extend({
      vars: (_theme, props) => {
        return {
          root: {
            ...(props.variant === "subtle" &&
              props.color === "dark" && {
                "--ai-color": "var(--mantine-color-default-color)",
                "--ai-hover": "var(--mantine-color-default-hover)",
              }),
          },
        };
      },
    }),
  },
  ***/
});

// Mantine semantic colors -> shared tokens (tokens.css), for both schemes.
const tokenBridge = {
  "--mantine-primary-color-contrast": "var(--accent-text)",
  "--mantine-color-body": "var(--canvas)",
  "--mantine-color-text": "var(--foreground)",
  "--mantine-color-dimmed": "var(--muted)",
  "--mantine-color-default": "var(--canvas)",
  "--mantine-color-default-hover": "var(--hover)",
  "--mantine-color-default-color": "var(--foreground)",
  "--mantine-color-default-border": "var(--border-strong)",
};

export const mantineCssResolver: CSSVariablesResolver = (theme) => ({
  variables: {
    ...v8CssVariablesResolver(theme).variables,
    "--input-error-size": theme.fontSizes.sm,
  },
  light: {
    ...v8CssVariablesResolver(theme).light,
    ...tokenBridge,
    "--mantine-color-dimmed": "var(--muted)",
    "--mantine-color-dark-light-color": "#4e5359",
    "--mantine-color-dark-light-hover": "var(--mantine-color-gray-light-hover)",
    // Override the semantic error color so input error text / borders /
    // required asterisks meet WCAG AA 4.5:1 contrast on the filled-input
    // background (#f1f3f5). red.6 (#d43535) lands at 4.36:1; red.7 (#bc2727)
    // gives ~5.7:1. Does not affect other red usages.
    "--mantine-color-error": "var(--mantine-color-red-7)",
    // Bump subtle-gray icon/text color from gray.6 (#868e96, 2.99:1 on filled
    // input — fails WCAG AA 3:1 for non-text) to gray.7 (#495057, 7.35:1).
    // Affects ActionIcon variant="subtle" color="gray" (password visibility
    // toggle, row action menus, etc.).
    "--mantine-color-gray-light-color": "var(--mantine-color-gray-7)",
    // Bump input placeholder color from gray.5 (#adb5bd, 1.87:1 on filled
    // input — fails WCAG AA 4.5:1) to #686868 (5.01:1 on filled, 5.57:1 on
    // white). Halfway between Mantine's gray.6 and gray.7 so the placeholder
    // stays visually distinct from real text while clearing the bar with a
    // safe margin. Affects placeholders across all Mantine inputs.
    "--mantine-color-placeholder": "#686868",
    // Bump variant="light" red text from red.6 (#d43535, 4.17:1 on the
    // 10% red-over-white blended pink background — fails WCAG AA 4.5:1)
    // to red.7 (#bc2727, 5.26:1). Affects every <Button color="red"
    // variant="light"> and matching Badge / Text usages (destructive
    // actions, red badges).
    "--mantine-color-red-light-color": "var(--mantine-color-red-7)",
    // Bump variant="light" green text. Green is inherently bright in
    // luminance, so even Mantine's green.9 (#2b8a3e, 3.78:1) fails 4.5:1
    // on the light-green bg. Use a custom dark green (#1b5e20, Material
    // green 900) outside the standard palette range. New contrast:
    // ~6.8:1. Affects every <Badge color="green" variant="light"> and
    // matching Button / Text usages.
    "--mantine-color-green-light-color": "#1B5E20",
    "--mantine-color-orange-light-color": "#a63508",
  },
  dark: {
    ...v8CssVariablesResolver(theme).dark,
    ...tokenBridge,
    "--mantine-color-dark-light-color": "var(--mantine-color-gray-4)",
    "--mantine-color-dark-light-hover": "var(--mantine-color-default-hover)",
  },
});
