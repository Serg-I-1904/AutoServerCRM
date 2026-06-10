import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:8000/api";

// запасной прайс для админки
const defaultServiceTypes = [
  { id: "default-1", name: "Техническое обслуживание", priceMin: 3000, priceMax: 18000 },
  { id: "default-2", name: "Ремонт подвески", priceMin: 2500, priceMax: 35000 },
  { id: "default-3", name: "Ремонт тормозной системы", priceMin: 2000, priceMax: 22000 },
  { id: "default-4", name: "Ремонт АКПП", priceMin: 12000, priceMax: 150000 },
  { id: "default-5", name: "Ремонт МКПП", priceMin: 8000, priceMax: 90000 },
  { id: "default-6", name: "Ремонт стартеров", priceMin: 2500, priceMax: 15000 },
  { id: "default-7", name: "Ремонт генераторов", priceMin: 3000, priceMax: 18000 },
  { id: "default-8", name: "Шиномонтаж", priceMin: 300, priceMax: 6000 },
  { id: "default-9", name: "Ремонт двигателя", priceMin: 15000, priceMax: 250000 },
  { id: "default-10", name: "Диагностика автомобиля", priceMin: 1000, priceMax: 6000 },
  { id: "default-11", name: "Дополнительный сервис", priceMin: 500, priceMax: 15000 },
  { id: "default-12", name: "Ремонт кондиционера", priceMin: 2500, priceMax: 35000 },
];

export default function Admin() {
  const [cars, setCars] = useState([]);
  const [services, setServices] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [typeName, setTypeName] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [hoveredButton, setHoveredButton] = useState("");
  const [focused, setFocused] = useState("");
  const token = localStorage.getItem("token");
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @keyframes modalIn { from { opacity: 0; transform: scale(0.92) translateY(24px); } to { opacity: 1; transform: scale(1) translateY(0); } }
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes cardSlideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes pageFadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes dotBounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
      @keyframes pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(37,99,235,0.5); } 50% { box-shadow: 0 0 0 6px rgba(37,99,235,0); } }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    try {
      const carsRes = await axios.get(`${API_URL}/admin/cars`, config);
      setCars(carsRes.data);
    } catch (e) {
      console.log(e);
    }

    try {
      const servicesRes = await axios.get(`${API_URL}/admin/services`, config);
      setServices(servicesRes.data);
    } catch (e) {
      console.log(e);
    }

    try {
      const typesRes = await axios.get(`${API_URL}/service-type`);
      setServiceTypes(typesRes.data);
    } catch (e) {
      console.log(e);
      setServiceTypes(defaultServiceTypes);
    }

    try {
      const reviewsRes = await axios.get(`${API_URL}/review`);
      setReviews(reviewsRes.data);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  // создаем услугу в прайсе
  const createServiceType = async () => {
    try {
      if (!typeName || !priceMin || !priceMax) return alert("Заполните все поля");
      await axios.post(`${API_URL}/service-type`, { name: typeName, priceMin, priceMax }, config);
      setTypeName("");
      setPriceMin("");
      setPriceMax("");
      setShowTypeModal(false);
      loadData();
    } catch (e) {
      console.log(e);
      alert("Ошибка создания услуги");
    }
  };

  // удаляем услугу из прайса
  const deleteServiceType = async (id) => {
    try {
      await axios.delete(`${API_URL}/service-type/${id}`, config);
      loadData();
    } catch (e) {
      console.log(e);
      alert("Ошибка удаления услуги");
    }
  };

  // удаляем машину клиента
  const deleteCar = async (id) => {
    try {
      await axios.delete(`${API_URL}/admin/car/${id}`, config);
      loadData();
    } catch (e) {
      console.log(e);
      alert("Ошибка удаления машины");
    }
  };

  // удаляем заявку
  const deleteService = async (id) => {
    try {
      await axios.delete(`${API_URL}/admin/service/${id}`, config);
      loadData();
    } catch (e) {
      console.log(e);
      alert("Ошибка удаления заявки");
    }
  };

  // меняем статус заявки
  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${API_URL}/admin/service/${id}`, { status }, config);
      loadData();
    } catch (e) {
      console.log(e);
      alert("Ошибка изменения статуса");
    }
  };

  if (loading) return <Loader />;

  return (
    <main style={pageStyle}>
      <section className="hero-panel hero-panel-small">
        <div>
          <h1>Управление клиентами и сервисными заявками</h1>
          <p>Контроль всех авто в системе и оперативная обработка обращений.</p>
        </div>
      </section>

      <section style={cardStyle}>
        <div style={sectionHeadInlineStyle}>
          <div><h2 style={titleStyle}>Перечень услуг</h2><p style={mutedStyle}>Управление прайс-листом.</p></div>
          <button onClick={() => setShowTypeModal(true)} style={yellowButtonStyle(hoveredButton === "add-type")} onMouseEnter={() => setHoveredButton("add-type")} onMouseLeave={() => setHoveredButton("")}>Добавить услугу</button>
        </div>
        <div style={stackStyle}>
          {(serviceTypes.length ? serviceTypes : defaultServiceTypes).map((type, index) => (
            <div key={type.id} style={{ ...adminCardStyle, animationDelay: `${index * 0.07}s` }}>
              <div><h3>{type.name}</h3><p style={priceStyle}>{formatPrice(type)}</p></div>
              {!String(type.id).startsWith("default-") && <button onClick={() => deleteServiceType(type.id)} style={dangerButtonStyle}>Удалить</button>}
            </div>
          ))}
        </div>
      </section>

      <section style={cardStyle}>
        <h2 style={titleStyle}>Машины</h2>
        <div style={stackStyle}>
          {cars.map((car, index) => (
            <div key={car.id} style={{ ...adminCardStyle, animationDelay: `${index * 0.07}s` }}>
              <div><h3>{car.brand} {car.model}</h3><p style={mutedStyle}>Год: {car.year}</p><p style={mutedStyle}>Владелец: {car.User?.email}</p></div>
              <button onClick={() => deleteCar(car.id)} style={dangerButtonStyle}>Удалить</button>
            </div>
          ))}
        </div>
      </section>

      <section style={cardStyle}>
        <h2 style={titleStyle}>Заявки</h2>
        <div style={stackStyle}>
          {services.map((service, index) => (
            <div key={service.id} style={{ ...adminCardStyle, animationDelay: `${index * 0.07}s` }}>
              <div>
                <h3>{service.problem}</h3>
                <p style={mutedStyle}>Телефон: {service.phone}</p>
                <p style={mutedStyle}>Клиент: {service.User?.email}</p>
                <p style={mutedStyle}>Авто: {service.Car?.brand} {service.Car?.model}</p>
                {service.ServiceType && <p style={priceStyle}>{service.ServiceType.name}: {formatPrice(service.ServiceType)}</p>}
                <div style={statusStyle(service.status)}>{service.status}</div>
              </div>
              <div style={actionsStyle}>
                <button onClick={() => updateStatus(service.id, "В работе")} style={ghostButtonStyle}>В работу</button>
                <button onClick={() => updateStatus(service.id, "Завершена")} style={smallYellowButtonStyle}>Завершить</button>
                <button onClick={() => deleteService(service.id)} style={dangerButtonStyle}>Удалить</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={cardStyle}>
        <h2 style={titleStyle}>Отзывы</h2>
        <div style={stackStyle}>
          {reviews.map((review, index) => (
            <div key={review.id} style={{ ...adminCardStyle, animationDelay: `${index * 0.07}s` }}>
              <div>
                <h3>{review.User?.email}</h3>
                <p style={mutedStyle}>Заявка: {review.ServiceRequest?.problem}</p>
                <p style={starsStyle}>{"★".repeat(review.rating)}</p>
                <p style={mutedStyle}>{review.comment}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {showTypeModal && (
        <Modal title="Новая услуга" onClose={() => setShowTypeModal(false)}>
          <input value={typeName} onChange={(e) => setTypeName(e.target.value)} onFocus={() => setFocused("name")} onBlur={() => setFocused("")} placeholder="Название" style={inputStyle(focused === "name")} />
          <input value={priceMin} onChange={(e) => setPriceMin(e.target.value)} onFocus={() => setFocused("min")} onBlur={() => setFocused("")} placeholder="Цена от" type="number" style={inputStyle(focused === "min")} />
          <input value={priceMax} onChange={(e) => setPriceMax(e.target.value)} onFocus={() => setFocused("max")} onBlur={() => setFocused("")} placeholder="Цена до" type="number" style={inputStyle(focused === "max")} />
          <button onClick={createServiceType} style={yellowButtonStyle(hoveredButton === "save-type")} onMouseEnter={() => setHoveredButton("save-type")} onMouseLeave={() => setHoveredButton("")}>Сохранить</button>
        </Modal>
      )}
    </main>
  );
}

function Modal({ title, onClose, children }) {
  return <div style={overlayStyle} onClick={onClose}><section style={modalStyle} onClick={(e) => e.stopPropagation()}><div style={modalHeadStyle}><h2 style={modalTitleStyle}>{title}</h2><button onClick={onClose} style={closeStyle}>✕</button></div>{children}</section></div>;
}

function Loader() {
  return <div style={loaderStyle}>{[0, 1, 2].map((i) => <div key={i} style={{ ...loaderDotStyle, animationDelay: `${i * 0.15}s` }} />)}</div>;
}

const formatPrice = (service) => `${Number(service.priceMin).toLocaleString("ru-RU")}₽–${Number(service.priceMax).toLocaleString("ru-RU")}₽`;
const yellowButtonStyle = (hovered) => ({ background: hovered ? "#ffc933" : "#ffb800", border: "none", padding: "13px", width: "fit-content", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "15px", transform: hovered ? "scale(1.03)" : "scale(1)", boxShadow: hovered ? "0 4px 20px rgba(255,184,0,0.35)" : "none", transition: "all 0.18s ease" });
const inputStyle = (focused) => ({ width: "100%", padding: "13px 14px", borderRadius: "6px", border: `1px solid ${focused ? "#ffb800" : "#c0c7cb"}`, background: "#ffffff", color: "#050505", fontSize: "15px", marginBottom: "14px", boxSizing: "border-box", outline: "none" });
const statusStyle = (status) => ({ marginTop: "10px", width: "fit-content", borderRadius: "999px", padding: "8px 12px", color: "white", background: status === "Завершена" ? "#22c55e" : status === "В работе" ? "#f59e0b" : "#2563eb", animation: status === "Новая" ? "pulse 2s ease infinite" : "none" });
const pageStyle = { maxWidth: "1180px", margin: "0 auto", display: "grid", gap: "18px", animation: "pageFadeIn 0.35s ease forwards" };
const cardStyle = { background: "#ffffff", border: "1px solid #cfd5d8", borderTop: "6px solid #ffb800", borderRadius: "8px", padding: "24px", color: "#050505", boxShadow: "0 12px 28px rgba(0,0,0,0.07)" };
const titleStyle = { color: "#050505", fontSize: "30px" };
const mutedStyle = { color: "#6b7280", marginTop: "6px" };
const priceStyle = { color: "#ffb800", marginTop: "6px", fontWeight: 700 };
const stackStyle = { marginTop: "14px", display: "grid", gap: "12px" };
const sectionHeadInlineStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" };
const adminCardStyle = { background: "#ffffff", border: "1px solid #cfd5d8", borderRadius: "8px", padding: "16px", color: "#050505", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "14px", boxShadow: "0 8px 20px rgba(0,0,0,0.05)", animation: "cardSlideUp 0.3s ease forwards", opacity: 0 };
const actionsStyle = { display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "flex-end" };
const dangerButtonStyle = { background: "#dc2626", color: "white", border: "none", borderRadius: "6px", padding: "10px 14px", fontWeight: "bold", cursor: "pointer" };
const ghostButtonStyle = { background: "#ffffff", color: "#050505", border: "1px solid #c0c7cb", borderRadius: "6px", padding: "10px 14px", fontWeight: "bold", cursor: "pointer" };
const smallYellowButtonStyle = { background: "#ffb800", border: "none", borderRadius: "6px", padding: "10px 14px", fontWeight: "bold", cursor: "pointer" };
const starsStyle = { color: "#ffb800", marginTop: "6px", fontSize: "20px" };
const overlayStyle = { position: "fixed", inset: 0, background: "rgba(17,24,39,0.38)", zIndex: 1000, display: "flex", justifyContent: "center", alignItems: "center", animation: "fadeIn 0.2s ease forwards" };
const modalStyle = { background: "#ffffff", border: "1px solid #cfd5d8", borderRadius: "8px", padding: "32px", minWidth: "420px", maxWidth: "560px", width: "90%", boxShadow: "0 24px 60px rgba(0,0,0,0.22)", animation: "modalIn 0.28s cubic-bezier(0.34,1.56,0.64,1) forwards" };
const modalHeadStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" };
const modalTitleStyle = { color: "#050505", fontSize: "22px", fontWeight: "bold" };
const closeStyle = { background: "transparent", border: "none", color: "#9ca3af", fontSize: "20px", cursor: "pointer" };
const loaderStyle = { display: "flex", gap: "8px", justifyContent: "center", marginTop: "60px" };
const loaderDotStyle = { width: "10px", height: "10px", borderRadius: "999px", background: "#ffb800", animation: "dotBounce 0.7s ease infinite" };
