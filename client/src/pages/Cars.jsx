import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:8000/api";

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

export default function Cars() {
  const [cars, setCars] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCar, setSelectedCar] = useState(null);
  const [showCarModal, setShowCarModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);
  const [hoveredButton, setHoveredButton] = useState("");
  const [focused, setFocused] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [problem, setProblem] = useState("");
  const [phone, setPhone] = useState("+7");
  const [serviceTypeId, setServiceTypeId] = useState("");

  const token = localStorage.getItem("token");
  const config = { headers: { Authorization: `Bearer ${token}` } };

  // добавляем анимации для карточек и модалок
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @keyframes modalIn { from { opacity: 0; transform: scale(0.92) translateY(24px); } to { opacity: 1; transform: scale(1) translateY(0); } }
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes cardSlideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes pageFadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes dotBounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const carsRes = await axios.get(`${API_URL}/car`, config);
      setCars(carsRes.data);
    } catch (e) {
      console.log(e);
    }

    try {
      const typesRes = await axios.get(`${API_URL}/service-type`);
      setServiceTypes(typesRes.data);
    } catch (e) {
      console.log(e);
      setServiceTypes(defaultServiceTypes);
    } finally {
      setLoading(false);
    }
  };

  // создаем новую машину
  const createCar = async () => {
    try {
      if (!brand || !model || !year) return alert("Заполните все поля");
      await axios.post(`${API_URL}/car`, { brand, model, year: Number(year) }, config);
      setBrand("");
      setModel("");
      setYear("");
      setShowCarModal(false);
      loadData();
    } catch (e) {
      console.log(e);
      alert("Ошибка создания автомобиля");
    }
  };

  // открываем заявку
  const openRequestModal = (car) => {
    setSelectedCar(car);
    setProblem("");
    setPhone("+7");
    setServiceTypeId("");
    setShowRequestModal(true);
  };

  // отправляем заявку в сервис
  const createRequest = async () => {
    try {
      if (!problem || !phone) return alert("Заполните все поля");
      if (!/^\+7\d{10}$/.test(phone)) return alert("Телефон должен быть в формате +79991234567");
      await axios.post(`${API_URL}/service`, {
        problem,
        phone,
        CarId: selectedCar.id,
        ServiceTypeId: canSendServiceType ? serviceTypeId : null,
      }, config);
      alert("Заявка создана");
      setShowRequestModal(false);
    } catch (e) {
      console.log(e);
      alert("Ошибка создания заявки");
    }
  };

  const handlePhoneChange = (value) => {
    const digits = value.replace(/\D/g, "");
    const normalizedDigits = digits.startsWith("7") ? digits.slice(1) : digits;
    setPhone(`+7${normalizedDigits.slice(0, 10)}`);
  };

  const visibleServiceTypes = serviceTypes.length ? serviceTypes : defaultServiceTypes;
  const selectedServiceType = visibleServiceTypes.find((item) => String(item.id) === serviceTypeId);
  const canSendServiceType = serviceTypeId && !String(serviceTypeId).startsWith("default-");

  if (loading) return <Loader />;

  return (
    <main style={pageStyle}>
      <section className="hero-panel hero-panel-small">
        <div>
          <h1>Ваши автомобили и новые заявки</h1>
          <p>Нажмите на карточку автомобиля, чтобы оформить заявку на обслуживание.</p>
          <div className="hero-actions">
            <button onClick={() => setShowCarModal(true)} style={{ ...yellowButtonStyle(hoveredButton === "add"), width: "fit-content" }} onMouseEnter={() => setHoveredButton("add")} onMouseLeave={() => setHoveredButton("")}>Добавить авто</button>
          </div>
        </div>
      </section>

      <section style={cardStyle}>
        <div className="section-head">
          <h2 style={titleStyle}>Список автомобилей</h2>
          <p style={mutedStyle}>Клик по карточке открывает форму заявки.</p>
        </div>
        <div style={gridStyle}>
          {cars.length === 0 && <p style={mutedStyle}>Автомобили пока не добавлены.</p>}
          {cars.map((car, index) => (
            <div key={car.id} onClick={() => openRequestModal(car)} onMouseEnter={() => setHoveredId(car.id)} onMouseLeave={() => setHoveredId(null)} style={{ ...carStyle, ...(hoveredId === car.id ? carHoverStyle : {}), animationDelay: `${index * 0.07}s` }}>
              <h2>{car.brand} {car.model}</h2>
              <p style={mutedStyle}>Год выпуска: {car.year}</p>
            </div>
          ))}
        </div>
      </section>

      {showCarModal && (
        <Modal title="Добавить автомобиль" onClose={() => setShowCarModal(false)}>
          <input value={brand} onChange={(e) => setBrand(e.target.value)} onFocus={() => setFocused("brand")} onBlur={() => setFocused("")} placeholder="Марка" style={inputStyle(focused === "brand")} />
          <input value={model} onChange={(e) => setModel(e.target.value)} onFocus={() => setFocused("model")} onBlur={() => setFocused("")} placeholder="Модель" style={inputStyle(focused === "model")} />
          <input value={year} onChange={(e) => setYear(e.target.value)} onFocus={() => setFocused("year")} onBlur={() => setFocused("")} placeholder="Год" type="number" style={inputStyle(focused === "year")} />
          <button onClick={createCar} style={yellowButtonStyle(hoveredButton === "save")} onMouseEnter={() => setHoveredButton("save")} onMouseLeave={() => setHoveredButton("")}>Сохранить</button>
        </Modal>
      )}

      {showRequestModal && selectedCar && (
        <Modal title={`Заявка: ${selectedCar.brand} ${selectedCar.model}`} onClose={() => setShowRequestModal(false)}>
          <select value={serviceTypeId} onChange={(e) => setServiceTypeId(e.target.value)} style={inputStyle(false)}>
            <option value="">Тип услуги не выбран</option>
            {visibleServiceTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
          </select>
          {selectedServiceType && <div style={priceHintStyle}>Ориентировочная стоимость: {formatPrice(selectedServiceType)}</div>}
          <input placeholder="Опишите проблему" value={problem} onChange={(e) => setProblem(e.target.value)} onFocus={() => setFocused("problem")} onBlur={() => setFocused("")} style={inputStyle(focused === "problem")} />
          <input placeholder="Телефон" value={phone} onChange={(e) => handlePhoneChange(e.target.value)} inputMode="tel" maxLength={12} onFocus={() => setFocused("phone")} onBlur={() => setFocused("")} style={inputStyle(focused === "phone")} />
          <button onClick={createRequest} style={yellowButtonStyle(hoveredButton === "request")} onMouseEnter={() => setHoveredButton("request")} onMouseLeave={() => setHoveredButton("")}>Отправить заявку</button>
        </Modal>
      )}
    </main>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={overlayStyle} onClick={onClose}>
      <section style={modalStyle} onClick={(e) => e.stopPropagation()}>
        <div style={modalHeadStyle}>
          <h2 style={modalTitleStyle}>{title}</h2>
          <button onClick={onClose} style={closeStyle}>✕</button>
        </div>
        {children}
      </section>
    </div>
  );
}

function Loader() {
  return <div style={loaderStyle}>{[0, 1, 2].map((i) => <div key={i} style={{ ...loaderDotStyle, animationDelay: `${i * 0.15}s` }} />)}</div>;
}

const formatPrice = (service) => `${Number(service.priceMin).toLocaleString("ru-RU")}₽–${Number(service.priceMax).toLocaleString("ru-RU")}₽`;
const yellowButtonStyle = (hovered) => ({ background: hovered ? "#ffc933" : "#ffb800", border: "none", padding: "13px", width: "100%", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "15px", transform: hovered ? "scale(1.03)" : "scale(1)", boxShadow: hovered ? "0 4px 20px rgba(255,184,0,0.35)" : "none", transition: "all 0.18s ease" });
const inputStyle = (focused) => ({ width: "100%", padding: "13px 14px", borderRadius: "6px", border: `1px solid ${focused ? "#ffb800" : "#c0c7cb"}`, background: "#ffffff", color: "#050505", fontSize: "15px", marginBottom: "14px", boxSizing: "border-box", outline: "none" });
const pageStyle = { maxWidth: "1180px", margin: "0 auto", display: "grid", gap: "18px", animation: "pageFadeIn 0.35s ease forwards" };
const cardStyle = { background: "#ffffff", border: "1px solid #cfd5d8", borderTop: "6px solid #ffb800", borderRadius: "8px", padding: "24px", color: "#050505", boxShadow: "0 12px 28px rgba(0,0,0,0.07)" };
const titleStyle = { color: "#050505", fontSize: "30px" };
const mutedStyle = { color: "#6b7280", marginTop: "6px" };
const gridStyle = { marginTop: "18px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" };
const carStyle = { background: "#ffffff", border: "1px solid #cfd5d8", borderRadius: "8px", padding: "16px", cursor: "pointer", color: "#050505", transform: "translateY(0)", boxShadow: "0 8px 20px rgba(0,0,0,0.05)", transition: "all 0.2s ease", animation: "cardSlideUp 0.3s ease forwards", opacity: 0 };
const carHoverStyle = { transform: "translateY(-4px)", boxShadow: "0 14px 30px rgba(0,0,0,0.12)", borderColor: "#ffb800" };
const overlayStyle = { position: "fixed", inset: 0, background: "rgba(17,24,39,0.38)", zIndex: 1000, display: "flex", justifyContent: "center", alignItems: "center", animation: "fadeIn 0.2s ease forwards" };
const modalStyle = { background: "#ffffff", border: "1px solid #cfd5d8", borderRadius: "8px", padding: "32px", minWidth: "420px", maxWidth: "560px", width: "90%", boxShadow: "0 24px 60px rgba(0,0,0,0.22)", animation: "modalIn 0.28s cubic-bezier(0.34,1.56,0.64,1) forwards" };
const modalHeadStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" };
const modalTitleStyle = { color: "#050505", fontSize: "22px", fontWeight: "bold" };
const closeStyle = { background: "transparent", border: "none", color: "#9ca3af", fontSize: "20px", cursor: "pointer" };
const priceHintStyle = { color: "#ffb800", marginBottom: "14px", fontWeight: "bold" };
const loaderStyle = { display: "flex", gap: "8px", justifyContent: "center", marginTop: "60px" };
const loaderDotStyle = { width: "10px", height: "10px", borderRadius: "999px", background: "#ffb800", animation: "dotBounce 0.7s ease infinite" };
