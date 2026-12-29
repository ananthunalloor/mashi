import React from "react";
import ReactDOM from "react-dom/client";

import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/spline-sans-mono";
import "@fontsource-variable/wix-madefor-display";
import "./styles/index.css";

import App from "./App";
import { applyTheme, loadTheme } from "./theme/theme";

applyTheme(loadTheme()); // before the first paint, to prevent a flash

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
