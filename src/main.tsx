import { createRoot } from "react-dom/client";
import "@fontsource-variable/anek-latin";
import "@fontsource-variable/anek-malayalam";
import "@fontsource-variable/anek-kannada";
import "@fontsource-variable/anek-devanagari";
import "./style.css";
import App from "./App";
createRoot(document.getElementById("root")!).render(<App />);
