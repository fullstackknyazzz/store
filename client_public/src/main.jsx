import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import PublicStore from "./PublicStore.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <PublicStore />
  </StrictMode>
);
