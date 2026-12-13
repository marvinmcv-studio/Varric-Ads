import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/global.css";
import App from "./App";
import { installFocal } from "./lib/focalApply";

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
installFocal();
