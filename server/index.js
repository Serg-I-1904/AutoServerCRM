require("dotenv").config();

const express = require("express");

const cors = require("cors");

const cookieParser = require("cookie-parser");

const sequelize = require("./db");

require("./models");

const userRoutes =
  require("./routes/userRoutes");

const carRoutes =
  require("./routes/carRoutes");

const serviceRoutes =
  require("./routes/serviceRoutes");

const adminRoutes =
  require("./routes/adminRoutes");

const serviceTypeRoutes =
  require("./routes/serviceTypeRoutes");

const reviewRoutes =
  require("./routes/reviewRoutes");

const { ServiceType } = require("./models");

const app = express();

// включаем базовые настройки api
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
  ],
  credentials: true,
}));

app.use(cookieParser());

app.use(express.json());

// подключаем основные роуты
app.use("/api/user", userRoutes);

app.use("/api/car", carRoutes);

app.use("/api/service", serviceRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/service-type", serviceTypeRoutes);

app.use("/api/review", reviewRoutes);

const PORT =
  process.env.PORT || 8000;

const start = async () => {
  try {
    // проверяем подключение к базе
    await sequelize.authenticate();

    console.log(
      "База данных подключена"
    );

    await sequelize.sync({
      alter: true,
    });

    // добавляем стартовый прайс
    await seedServiceTypes();

    console.log(
      "Таблицы синхронизированы"
    );

    app.listen(PORT, () => {
      console.log(
        `Сервер запущен: ${PORT}`
      );
    });
  } catch (e) {
    console.log(e);
  }
};

// создаем услуги, если их еще нет
const seedServiceTypes = async () => {
  const services = [
    { name: "Техническое обслуживание", priceMin: 3000, priceMax: 18000 },
    { name: "Ремонт подвески", priceMin: 2500, priceMax: 35000 },
    { name: "Ремонт тормозной системы", priceMin: 2000, priceMax: 22000 },
    { name: "Ремонт АКПП", priceMin: 12000, priceMax: 150000 },
    { name: "Ремонт МКПП", priceMin: 8000, priceMax: 90000 },
    { name: "Ремонт стартеров", priceMin: 2500, priceMax: 15000 },
    { name: "Ремонт генераторов", priceMin: 3000, priceMax: 18000 },
    { name: "Шиномонтаж", priceMin: 300, priceMax: 6000 },
    { name: "Ремонт двигателя", priceMin: 15000, priceMax: 250000 },
    { name: "Диагностика автомобиля", priceMin: 1000, priceMax: 6000 },
    { name: "Дополнительный сервис", priceMin: 500, priceMax: 15000 },
    { name: "Ремонт кондиционера", priceMin: 2500, priceMax: 35000 },
  ];

  for (const service of services) {
    await ServiceType.findOrCreate({
      where: { name: service.name },
      defaults: service,
    });
  }
};

start();
