import type { Preview } from "@storybook/react";
import "../src/styles/tokens.css";
import { CanekThemeProvider } from "../src/theme";

const preview: Preview = {
  // Selector de tema en la barra de Storybook: claro u oscuro para todas las historias.
  // También se puede abrir una historia en oscuro con `&globals=cnTheme:dark` en la URL.
  globalTypes: {
    cnTheme: {
      description: "Tema de Canek UI",
      toolbar: {
        title: "Tema",
        icon: "contrast",
        items: [
          { value: "light", title: "Claro", icon: "sun" },
          { value: "dark", title: "Oscuro", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { cnTheme: "light" },
  decorators: [
    (Story, context) => {
      const mode = context.globals.cnTheme === "dark" ? "dark" : "light";
      return (
        // `key` vuelve a crear el tema de MUI al cambiar de modo
        <CanekThemeProvider key={mode} mode={mode}>
          <div
            data-cn-theme={mode}
            style={{
              padding: "1.5rem",
              minHeight: "100vh",
              boxSizing: "border-box",
              background: "var(--cn-color-bg, #fafbfc)",
              color: "var(--cn-color-text, #222831)",
            }}
          >
            <Story />
          </div>
        </CanekThemeProvider>
      );
    },
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: "light",
      values: [
        { name: "light", value: "#fafbfc" },
        { name: "white", value: "#ffffff" },
      ],
    },
    a11y: {
      config: {
        rules: [{ id: "color-contrast", enabled: true }],
      },
    },
  },
};

export default preview;
