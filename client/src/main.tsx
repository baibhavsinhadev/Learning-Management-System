import { createRoot } from "react-dom/client";

import App from "@/app/app";
import AppProviders from "@/app/providers";

import "@/styles/globals.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Application root element not found.");
}

createRoot(rootElement).render(
  <AppProviders>
    <App />
  </AppProviders>,
);
