import React from "react";
import ReactDOM from "react-dom/client";

import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/spline-sans-mono";
import "@fontsource-variable/wix-madefor-display";
import "./styles/index.css";

import App from "./App";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
