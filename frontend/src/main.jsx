import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App as AntdApp, ConfigProvider, theme } from "antd";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ThemeProvider, useTheme } from "./context/ThemeContext.jsx";
import "@fontsource-variable/geist";
import "./index.css";

const FONT = '"Geist Variable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

// antd draws its own tables, tabs, modals and messages, so it gets matching tokens per theme.
const ANTD_THEMES = {
  dark: {
    algorithm: theme.darkAlgorithm,
    token: { colorPrimary: "#c1532a", colorLink: "#e3814f", colorBgContainer: "#18181b", colorBgElevated: "#202024" },
    components: {
      Table: { headerBg: "#27272a", headerColor: "#f4f4f5", rowHoverBg: "#202024", borderColor: "#2a2a2e" },
    },
  },
  light: {
    algorithm: theme.defaultAlgorithm,
    token: {
      colorPrimary: "#c1532a",
      colorLink: "#9f4226",
      colorBgContainer: "#fdfdfd",
      colorBgElevated: "#ffffff",
      colorText: "#1b1b20",
      colorTextSecondary: "#4f4f58",
    },
    components: {
      Table: { headerBg: "#ececef", headerColor: "#1b1b20", rowHoverBg: "#f3f3f5", borderColor: "#e2e2e7" },
    },
  },
};

const ThemedApp = () => {
  const { resolved } = useTheme();
  const config = ANTD_THEMES[resolved];

  return (
    <ConfigProvider theme={{ ...config, token: { ...config.token, borderRadius: 8, fontFamily: FONT } }}>
      {/* component={false}: no wrapper element, so antd's global link styles don't override Tailwind classes */}
      <AntdApp component={false}>
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </AntdApp>
    </ConfigProvider>
  );
};

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <ThemedApp />
    </ThemeProvider>
  </StrictMode>
);
