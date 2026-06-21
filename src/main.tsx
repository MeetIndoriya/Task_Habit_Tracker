
  import { createRoot } from "react-dom/client";
  import App from "./app/App";
  import "./styles/index.css";

  // Initialize Sentry error tracking (no-op if VITE_SENTRY_DSN is not set)
  import { initSentry } from "./app/services/sentry";
  initSentry();

  createRoot(document.getElementById("root")!).render(<App />);
  