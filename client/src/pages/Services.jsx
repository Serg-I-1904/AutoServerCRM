import { useEffect, useState } from "react";
import axios from "axios";
import { FaCircleCheck, FaClock, FaWrench } from "react-icons/fa6";

const API_URL = "http://localhost:8000/api";

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewService, setReviewService] = useState(null);
  const [selectedRating, setSelectedRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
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
    fetchServices();
  }, []);

  // загружаем заявки клиента
  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/service`, config);
      setServices(response.data);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  // открываем форму отзыва
  const openReview = (service) => {
    setReviewService(service);
    setSelectedRating(5);
    setComment("");
  };

  // создаем отзыв по завершенной заявке
  const createReview = async () => {
    try {
      if (!comment) return alert("Напишите комментарий");
      await axios.post(`${API_URL}/review`, {
        rating: selectedRating,
        comment,
        ServiceRequestId: reviewService.id,
      }, config);
      setReviewService(null);
      fetchServices();
    } catch (e) {
      console.log(e);
      alert(e.response?.data?.message || "Ошибка создания отзыва");
    }
  };

  if (loading) return <Loader />;

  return (
    <main style={pageStyle}>
      <section className="hero-panel hero-panel-small">
        <div>
          <h1>История и статус ваших обращений</h1>
          <p>Следите за этапами ремонта: новая, в работе, завершена.</p>
        </div>
      </section>

      <section style={cardStyle}>
        <div className="section-head"><h2 style={titleStyle}>Мои заявки</h2></div>
        <div style={stackStyle}>
          {services.map((service, index) => (
            <div key={service.id} style={{ ...requestCardStyle, animationDelay: `${index * 0.07}s` }}>
              <div style={{ minWidth: 0 }}>
                <h2>{service.problem}</h2>
                <p style={mutedStyle}>{service.phone}</p>
                <p style={mutedStyle}>{service.Car ? `${service.Car.brand} ${service.Car.model}` : "Автомобиль не указан"}</p>
                {service.ServiceType && <p style={priceStyle}>{service.ServiceType.name}: {formatPrice(service.ServiceType)}</p>}
                <div className="status-track">
                  <div className={`status-step ${isReached(service.status, "Новая") ? "is-reached" : ""}`}><FaClock /></div>
                  <div className={`status-step ${isReached(service.status, "В работе") ? "is-reached" : ""}`}><FaWrench /></div>
                  <div className={`status-step ${isReached(service.status, "Завершена") ? "is-reached" : ""}`}><FaCircleCheck /></div>
                </div>
                {service.status === "Завершена" && (
                  service.Review ? (
                    <div style={reviewBoxStyle}>
                      <div style={starsSmallStyle}>{"★".repeat(service.Review.rating)}</div>
                      <p style={mutedStyle}>{service.Review.comment}</p>
                    </div>
                  ) : (
                    <button onClick={() => openReview(service)} style={{ ...yellowButtonStyle(hoveredButton === `review-${service.id}`), marginTop: "12px", width: "fit-content" }} onMouseEnter={() => setHoveredButton(`review-${service.id}`)} onMouseLeave={() => setHoveredButton("")}>Оставить отзыв</button>
                  )
                )}
              </div>
              <div style={statusStyle(service.status)}><span>{getStatusIcon(service.status)}</span><span>{service.status}</span></div>
            </div>
          ))}
        </div>
      </section>

      {reviewService && (
        <Modal title="Оставить отзыв" onClose={() => setReviewService(null)}>
          <div style={ratingStyle}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} onClick={() => setSelectedRating(star)} onMouseEnter={() => setHoveredRating(star)} onMouseLeave={() => setHoveredRating(0)} style={starStyle((hoveredRating || selectedRating) >= star)}>★</button>
            ))}
          </div>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} onFocus={() => setFocused("comment")} onBlur={() => setFocused("")} placeholder="Ваш комментарий" rows={4} style={inputStyle(focused === "comment")} />
          <button onClick={createReview} style={yellowButtonStyle(hoveredButton === "send")} onMouseEnter={() => setHoveredButton("send")} onMouseLeave={() => setHoveredButton("")}>Отправить отзыв</button>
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
const isReached = (current, target) => ["Новая", "В работе", "Завершена"].indexOf(current) >= ["Новая", "В работе", "Завершена"].indexOf(target);
const getStatusIcon = (status) => status === "Завершена" ? <FaCircleCheck /> : status === "В работе" ? <FaWrench /> : <FaClock />;
const statusStyle = (status) => ({ borderRadius: "999px", padding: "8px 12px", color: "white", fontSize: "13px", fontWeight: 700, whiteSpace: "nowrap", background: status === "Завершена" ? "#22c55e" : status === "В работе" ? "#f59e0b" : "#2563eb", display: "inline-flex", gap: "6px", alignItems: "center", animation: status === "Новая" ? "pulse 2s ease infinite" : "none" });
const yellowButtonStyle = (hovered) => ({ background: hovered ? "#ffc933" : "#ffb800", border: "none", padding: "13px", width: "100%", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "15px", transform: hovered ? "scale(1.03)" : "scale(1)", boxShadow: hovered ? "0 4px 20px rgba(255,184,0,0.35)" : "none", transition: "all 0.18s ease" });
const inputStyle = (focused) => ({ width: "100%", padding: "13px 14px", borderRadius: "6px", border: `1px solid ${focused ? "#ffb800" : "#c0c7cb"}`, background: "#ffffff", color: "#050505", fontSize: "15px", marginBottom: "14px", boxSizing: "border-box", outline: "none", resize: "vertical" });
const pageStyle = { maxWidth: "1180px", margin: "0 auto", display: "grid", gap: "18px", animation: "pageFadeIn 0.35s ease forwards" };
const cardStyle = { background: "#ffffff", border: "1px solid #cfd5d8", borderTop: "6px solid #ffb800", borderRadius: "8px", padding: "24px", color: "#050505", boxShadow: "0 12px 28px rgba(0,0,0,0.07)" };
const titleStyle = { color: "#050505", fontSize: "30px" };
const mutedStyle = { color: "#6b7280", marginTop: "6px" };
const stackStyle = { marginTop: "14px", display: "grid", gap: "12px" };
const requestCardStyle = { background: "#ffffff", border: "1px solid #cfd5d8", borderRadius: "8px", padding: "16px", color: "#050505", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "14px", boxShadow: "0 8px 20px rgba(0,0,0,0.05)", animation: "cardSlideUp 0.3s ease forwards", opacity: 0 };
const priceStyle = { color: "#ffb800", marginTop: "6px", fontWeight: 700 };
const reviewBoxStyle = { marginTop: "12px", borderRadius: "6px", background: "#f9fafb", border: "1px solid #cfd5d8", padding: "12px" };
const starsSmallStyle = { color: "#ffb800", fontSize: "20px" };
const overlayStyle = { position: "fixed", inset: 0, background: "rgba(17,24,39,0.38)", zIndex: 1000, display: "flex", justifyContent: "center", alignItems: "center", animation: "fadeIn 0.2s ease forwards" };
const modalStyle = { background: "#ffffff", border: "1px solid #cfd5d8", borderRadius: "8px", padding: "32px", minWidth: "420px", maxWidth: "560px", width: "90%", boxShadow: "0 24px 60px rgba(0,0,0,0.22)", animation: "modalIn 0.28s cubic-bezier(0.34,1.56,0.64,1) forwards" };
const modalHeadStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" };
const modalTitleStyle = { color: "#050505", fontSize: "22px", fontWeight: "bold" };
const closeStyle = { background: "transparent", border: "none", color: "#9ca3af", fontSize: "20px", cursor: "pointer" };
const ratingStyle = { display: "flex", gap: "8px", marginBottom: "14px" };
const starStyle = (active) => ({ background: "transparent", border: "none", color: active ? "#ffb800" : "#374151", fontSize: "32px", cursor: "pointer", transition: "color 0.15s" });
const loaderStyle = { display: "flex", gap: "8px", justifyContent: "center", marginTop: "60px" };
const loaderDotStyle = { width: "10px", height: "10px", borderRadius: "999px", background: "#ffb800", animation: "dotBounce 0.7s ease infinite" };
