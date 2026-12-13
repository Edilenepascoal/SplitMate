import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { FriendsProvider } from "./context/FriendsContext";
import "./styles/global.css";
import "./styles/components.css";

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);

root.render(
    <React.StrictMode>
        <FriendsProvider>
            <App />
        </FriendsProvider>
    </React.StrictMode>
);