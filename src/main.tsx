import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/familjen-grotesk";
import "@fontsource-variable/jetbrains-mono";
import App from "./App";
import { applyTheme } from "./hooks/useTheme";
import { startCloudSync } from "./lib/cloudSync";
import "./index.css";

applyTheme();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

void startCloudSync();
