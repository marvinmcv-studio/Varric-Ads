import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/bebas-neue/latin-400.css";
import "@fontsource-variable/montserrat/wght.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "./styles/global.css";
import App from "./App";
import { installFocal } from "./lib/focalApply";
import { installPixels } from "./lib/pixels";

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
installFocal();
installPixels();
