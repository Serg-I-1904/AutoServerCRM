import { useState } from "react";

import axios from "axios";

export default function AddService({
    onCreated,
}) {
    const [problem, setProblem] =
        useState("");

    const [phone, setPhone] =
        useState("+7");

    const token = localStorage.getItem(
        "token"
    );

    const createService =
        async () => {
            if (
                !/^\\+7\\d{10}$/.test(phone)
            ) {
                alert(
                    "Введите телефон в формате +79991234567"
                );

                return;
            }

            try {
                await axios.post(
                    "http://localhost:8000/api/service",
                    {
                        problem,
                        phone,
                        CarId
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setProblem("");

                setPhone("+7");

                onCreated();
            } catch (e) {
                alert(
                    "Ошибка создания заявки"
                );
            }
        };

    return (
        <div style={containerStyle}>
            <h2 style={{ color: "#050505" }}>
                Создать заявку
            </h2>

            <input
                placeholder="Описание проблемы"
                value={problem}
                onChange={(e) =>
                    setProblem(e.target.value)
                }
                style={inputStyle}
            />

            <input
                placeholder="+79991234567"
                value={phone}
                onChange={(e) =>
                    setPhone(e.target.value)
                }
                style={inputStyle}
            />

            <button
                onClick={createService}
                style={buttonStyle}
            >
                Создать
            </button>
        </div>
    );
}

const containerStyle = {
    background: "#ffffff",
    border: "1px solid #cfd5d8",
    padding: "25px",
    borderRadius: "8px",
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    marginBottom: "30px",
    boxShadow: "0 12px 28px rgba(0,0,0,0.07)",
};

const inputStyle = {
    padding: "14px",
    borderRadius: "6px",
    border: "1px solid #c0c7cb",
    background: "#ffffff",
    color: "#050505",
};

const buttonStyle = {
    background: "#ffb800",
    border: "none",
    padding: "14px",
    borderRadius: "6px",
    fontWeight: "bold",
    cursor: "pointer",
};
