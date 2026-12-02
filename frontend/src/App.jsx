import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";

import AppRoutes from "./routes/AppRoutes";
import useAuthCheck from "./hooks/useAuthCheck";

function App() {
  useAuthCheck();

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="dark"
      />
      <AppRoutes />
    </>
  );
}

export default App;
