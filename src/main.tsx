import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/quicksand/400.css";
import "@fontsource/quicksand/500.css";
import "@fontsource/quicksand/600.css";
import "@fontsource/quicksand/700.css";
import "./index.css";
import App from "./App";
import { DownloadPage } from "./DownloadPage";

const isDownload = window.location.pathname.replace(/\/+$/, "") === "/download";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isDownload ? <DownloadPage /> : <App />}
  </StrictMode>,
);
