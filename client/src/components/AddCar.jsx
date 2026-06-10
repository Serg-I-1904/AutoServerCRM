import { useState } from "react";

import axios from "axios";

export default function AddCar({
  onCreated,
}) {
  const [brand, setBrand] =
    useState("");

  const [model, setModel] =
    useState("");

  const [year, setYear] =
    useState("");

  const token = localStorage.getItem(
    "token"
  );

  const createCar = async () => {
    try {
      if (
        !brand ||
        !model ||
        !year
      ) {
        alert(
          "Заполните все поля"
        );

        return;
      }

      await axios.post(
        "http://localhost:8000/api/car",
        {
          brand,
          model,
          year: Number(year),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setBrand("");
      setModel("");
      setYear("");

      if (onCreated) {
        onCreated();
      }
    } catch (e) {
      console.log(e);

      alert(
        "Ошибка создания автомобиля"
      );
    }
  };

  return (
    <div className="surface-card">
      <div className="section-head">
        <h2>Добавить автомобиль</h2>
        <p>Укажи данные авто, чтобы создавать заявки в один клик.</p>
      </div>

      <div className="form-grid">
        <input
          value={brand}
          onChange={(e) =>
            setBrand(
              e.target.value
            )
          }
          placeholder="Марка"
          className="field-input"
        />

        <input
          value={model}
          onChange={(e) =>
            setModel(
              e.target.value
            )
          }
          placeholder="Модель"
          className="field-input"
        />

        <input
          value={year}
          onChange={(e) =>
            setYear(
              e.target.value
            )
          }
          placeholder="Год"
          type="number"
          className="field-input"
        />

        <button onClick={createCar} className="btn btn-primary fit-content">
          Добавить
        </button>
      </div>
    </div>
  );
}