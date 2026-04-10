import { createBrowserRouter } from "react-router";
import { Root } from "./components/Root";
import { Step1Atelier } from "./components/steps/Step1Atelier";
import { Step2Concept } from "./components/steps/Step2Concept";
import { Step3Studio } from "./components/steps/Step3Studio";
import { Step4Museum } from "./components/steps/Step4Museum";
import { Step5Voyage } from "./components/steps/Step5Voyage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Step1Atelier },
      { path: "concept", Component: Step2Concept },
      { path: "studio", Component: Step3Studio },
      { path: "museum", Component: Step4Museum },
      { path: "voyage", Component: Step5Voyage },
    ],
  },
]);
