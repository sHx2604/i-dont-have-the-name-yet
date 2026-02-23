import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/styles/globals.css";
import "@charcoal-ui/icons";
import Home from "./index";
import ViewerPage from "./viewer";

const App = window.location.pathname === "/viewer" ? ViewerPage : Home;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
