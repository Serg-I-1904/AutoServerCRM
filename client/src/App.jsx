import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Cars from "./pages/Cars";
import Services from "./pages/Services";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import Register from "./pages/Register";
import axios from "axios";
import { useEffect, useState } from "react";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("role"));

  useEffect(() => {
    const refreshAuth = async () => {
      try {
        const response = await axios.post(
          "http://localhost:8000/api/user/refresh",
          {},
          {
            withCredentials: true,
          }
        );

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("role", response.data.user.role);
        setToken(response.data.token);
        setRole(response.data.user.role);
      } catch (e) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        setToken(null);
        setRole(null);
      }
    };

    refreshAuth();
  }, []);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar />
        <div className="app-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {token && (
              <>
                <Route path="/cars" element={<Cars />} />
                <Route path="/services" element={<Services />} />
              </>
            )}

            {role === "ADMIN" && (
              <Route path="/admin" element={<Admin />} />
            )}
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
