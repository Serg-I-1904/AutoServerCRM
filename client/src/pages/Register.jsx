import { useState } from "react";

import axios from "axios";

import { useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const register = async () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password || !confirmPassword) {
      return setError("Заполните все поля.");
    }

    if (!/\S+@\S+\.\S+/.test(normalizedEmail)) {
      return setError("Введите корректный email.");
    }

    if (password.length < 8) {
      return setError("Пароль должен быть не короче 8 символов.");
    }

    if (password !== confirmPassword) {
      return setError("Пароли не совпадают.");
    }

    try {
      setError("");
      await axios.post(
        "http://localhost:8000/api/user/register",
        {
          email: normalizedEmail,
          password,
        },
        {
          withCredentials: true,
        }
      );

      alert(
        "Регистрация успешна"
      );

      navigate("/login");
    } catch (e) {
      alert(
        "Ошибка регистрации"
      );
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <span className="hero-badge auth-badge">Новый клиент</span>
        <h1>Регистрация</h1>
        <p>Создайте кабинет для онлайн-записи в автосервис.</p>
        <div className="auth-tips">
          <span>Email для входа</span>
          <span>Надежный пароль от 8 символов</span>
        </div>

        {error && <div className="auth-error">{error}</div>}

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
          placeholder="Пароль (минимум 8 символов)"
          value={password}
          onChange={(e) =>
            setPassword(
              e.target.value
            )
          }
          className="field-input"
        />

        <input
          type="password"
          placeholder="Повторите пароль"
          value={confirmPassword}
          onChange={(e) =>
            setConfirmPassword(
              e.target.value
            )
          }
          className="field-input"
        />

        <button onClick={register} className="btn btn-primary">
          Зарегистрироваться
        </button>
      </section>
    </main>
  );
}
