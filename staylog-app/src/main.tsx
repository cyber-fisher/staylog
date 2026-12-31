import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./styles/tailwind.css";
import "./styles/tokens.css";
import "./styles/app.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <style href="staylog-layers" precedence="layers">
      {"@layer ui-sdk, properties, theme, base, components, utilities;"}
    </style>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
