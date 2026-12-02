import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import AppRoutes from "./src/routes/AppRoutes.jsx";
import reducer from "./src/redux/authSlice.js";

const store = configureStore({ reducer: { auth: reducer } });

const html = renderToString(
  <Provider store={store}>
    <MemoryRouter initialEntries={["/admin/services"]}>
      <AppRoutes />
    </MemoryRouter>
  </Provider>,
);

require("fs").writeFileSync("ssr-out.html", html);
console.log("has-page:", html.includes("Add New Service"));
