import { Link, NavLink } from "react-router-dom";
import brandImage from "../assets/autoserver-brand.png";
import {
  FaArrowRightFromBracket,
  FaCarSide,
  FaClipboardCheck,
  FaHouse,
  FaRightToBracket,
  FaScrewdriverWrench,
  FaUserPlus,
  FaUserShield,
} from "react-icons/fa6";
import axios from "axios";

export default function Navbar() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const logout = async () => {
    try {
      await axios.post(
        "http://localhost:8000/api/user/logout",
        {},
        {
          withCredentials: true,
        }
      );
    } catch (e) {
      console.log(e);
    }

    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/";
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-inner">
        <Link to="/" className="brand">
          <img src={brandImage} alt="AutoServer" className="brand-logo" />
          <span>AutoServer</span>
        </Link>

        <nav className="sidebar-links">
          <NavLink to="/" className={({ isActive }) => `sidebar-link ${isActive ? "is-active" : ""}`}>
            <FaHouse /> Главная
          </NavLink>
          {token && (
            <NavLink to="/cars" className={({ isActive }) => `sidebar-link ${isActive ? "is-active" : ""}`}>
              <FaCarSide /> Мои авто
            </NavLink>
          )}
          {token && (
            <NavLink to="/services" className={({ isActive }) => `sidebar-link ${isActive ? "is-active" : ""}`}>
              <FaClipboardCheck /> Заявки
            </NavLink>
          )}
          {role === "ADMIN" && (
            <NavLink to="/admin" className={({ isActive }) => `sidebar-link ${isActive ? "is-active" : ""}`}>
              <FaUserShield /> Панель
            </NavLink>
          )}
        </nav>

        <div className="sidebar-actions">
          {!token ? (
            <>
              <Link to="/register" className="sidebar-link sidebar-link-accent">
                <FaUserPlus />
                Регистрация
              </Link>
              <Link to="/login" className="sidebar-link">
                <FaRightToBracket />
                Вход
              </Link>
            </>
          ) : (
            <>
              {role === "ADMIN" && <span className="user-chip">Админ</span>}
              <button onClick={logout} className="sidebar-link sidebar-button">
                <FaArrowRightFromBracket />
                Выйти
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
