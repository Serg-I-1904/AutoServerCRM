import { useState } from "react";

import axios from "axios";

import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const login = async () => {
    try {
      const response = await axios.post(
        "http://localhost:8000/api/user/login",
        {
          email,
          password,
        },
        {
          withCredentials: true,
        }
      );

      localStorage.setItem(
        "token",
        response.data.token
      );

      localStorage.setItem(
        "role",
        response.data.user.role
      );

      navigate("/cars");

      window.location.reload();
    } catch (e) {
      alert("Ошибка входа");
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <span className="hero-badge auth-badge">Личный кабинет</span>
        <h1>Вход</h1>
        <p>Следите за машинами и заявками в одном месте.</p>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          className="field-input"
        />

        <input
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) =>
            setPassword(
              e.target.value
            )
          }
          className="field-input"
        />

        <button onClick={login} className="btn btn-primary">
          Войти
        </button>
      </section>
    </main>
  );
}
