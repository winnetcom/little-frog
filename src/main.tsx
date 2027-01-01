import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { StoryReader } from "./StoryReader";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StoryReader />
  </StrictMode>,
);
