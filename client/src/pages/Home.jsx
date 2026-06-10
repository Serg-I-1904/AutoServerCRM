import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import mapImage from "../assets/map.png";
import slideReception from "../assets/service-slide-2.jpg";
import slideDiagnostic from "../assets/service-slide-3.jpg";
import slideTire from "../assets/service-slide-4.jpg";

const API_URL = "http://localhost:8000/api";

// фото для карусели сервиса
const slides = [
  { image: slideTire, label: "Зона ремонта двигателя" },
  { image: slideReception, label: "Приёмка автомобилей" },
  { image: slideDiagnostic, label: "Диагностическое оборудование" },
];

// запасной прайс, если сервер еще не запущен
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

export default function Home() {
  const token = localStorage.getItem("token");
  const [serviceTypes, setServiceTypes] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [reviewVisible, setReviewVisible] = useState(0);
  const [reviewAnimating, setReviewAnimating] = useState(false);
  const [showServicesModal, setShowServicesModal] = useState(false);

  // добавляем анимации для страницы
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @keyframes pageFadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes dotBounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  // автоматически листаем фото сервиса
  useEffect(() => {
    const timer = setInterval(() => changeSlide(visible + 1), 4000);
    return () => clearInterval(timer);
  }, [visible]);

  // автоматически листаем отзывы
  useEffect(() => {
    if (reviews.length < 2) return undefined;
    const timer = setInterval(() => changeReview(reviewVisible + 1), 5000);
    return () => clearInterval(timer);
  }, [reviewVisible, reviews.length]);

  // прайс и отзывы
  const loadData = async () => {
    try {
      setLoading(true);
      const serviceTypesRes = await axios.get(`${API_URL}/service-type`);
      setServiceTypes(serviceTypesRes.data);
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

  const visibleServices = serviceTypes.length ? serviceTypes : defaultServiceTypes;

  const changeSlide = (index) => {
    setAnimating(true);
    setTimeout(() => {
      setVisible((index + slides.length) % slides.length);
      setAnimating(false);
    }, 180);
  };

  const changeReview = (index) => {
    if (!reviews.length) return;
    setReviewAnimating(true);
    setTimeout(() => {
      setReviewVisible((index + reviews.length) % reviews.length);
      setReviewAnimating(false);
    }, 180);
  };

  if (loading) return <Loader />;

  return (
    <main style={pageStyle}>
      <section className="hero-panel">
        <div>
          <h1>Ремонт и обслуживание авто</h1>
          <p>Онлайн-запись и понятные статусы заявок.</p>
          <div className="hero-actions">
            {token ? (
              <Link to="/cars" className="btn btn-primary">Добавить автомобиль</Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary">Записаться в сервис</Link>
                <Link to="/login" className="btn btn-ghost-light">Личный кабинет</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section style={cardStyle}>
        <div className="section-head">
          <h2 style={titleStyle}>Перечень услуг</h2>
        </div>
        <div style={gridStyle}>
          {visibleServices.slice(0, 6).map((service) => (
            <article key={service.id} style={serviceCardStyle}>
              <span>{service.name}</span>
              <strong style={priceStyle}>{formatPrice(service)}</strong>
            </article>
          ))}
        </div>
        <button onClick={() => setShowServicesModal(true)} style={moreButtonStyle}>Смотреть весь прайс</button>
      </section>

      <section style={cardStyle}>
        <div className="section-head">
          <h2 style={titleStyle}>Наш сервис</h2>
        </div>
        <Carousel slide={slides[visible]} visible={visible} animating={animating} onChange={changeSlide} />
      </section>

      <section style={{ ...cardStyle, ...aboutStyle }}>
        <div>
          <h2 style={titleStyle}>Контакты и адрес</h2>
          <ul className="contact-list">
            <li>+7 915 087 34 85</li>
            <li>г. Москва, г. Троицк, ул. Троицкая, д. 107</li>
            <li>Ежедневно: 09:00 - 21:00</li>
          </ul>
        </div>
        <img src={mapImage} alt="Карта автосервиса" className="map-preview" />
      </section>

      <section style={cardStyle}>
        <div className="section-head">
          <h2 style={titleStyle}>Отзывы клиентов</h2>
        </div>
        <ReviewCarousel
          reviews={reviews}
          visible={reviewVisible}
          animating={reviewAnimating}
          onChange={changeReview}
        />
      </section>

      {showServicesModal && (
        <div style={overlayStyle} onClick={() => setShowServicesModal(false)}>
          <section style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <div style={modalHeadStyle}>
              <h2 style={modalTitleStyle}>Перечень услуг</h2>
              <button onClick={() => setShowServicesModal(false)} style={closeStyle}>✕</button>
            </div>
            <div style={modalListStyle}>
              {visibleServices.map((service) => (
                <article key={service.id} style={serviceCardStyle}>
                  <span>{service.name}</span>
                  <strong style={priceStyle}>{formatPrice(service)}</strong>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

// карусель фотографий сервиса
function Carousel({ slide, visible, animating, onChange }) {
  return (
    <div style={carouselStyle}>
      <div style={{ ...slideStyle, opacity: animating ? 0 : 1, transform: animating ? "translateX(-30px)" : "translateX(0)" }}>
        <img src={slide.image} alt={slide.label} style={carouselImageStyle} />
      </div>
      <button style={{ ...carouselButtonStyle, left: "10px" }} onClick={() => onChange(visible - 1)}>‹</button>
      <button style={{ ...carouselButtonStyle, right: "10px" }} onClick={() => onChange(visible + 1)}>›</button>
      <div style={dotsStyle}>
        {slides.map((item, index) => (
          <button key={item.label} onClick={() => onChange(index)} style={{ ...dotStyle, background: visible === index ? "#ffb800" : "rgba(255,255,255,0.3)" }} />
        ))}
      </div>
    </div>
  );
}

// карусель отзывов клиентов
function ReviewCarousel({ reviews, visible, animating, onChange }) {
  if (!reviews.length) {
    return (
      <article style={reviewCardStyle}>
        <div style={starsStyle}>★★★★★</div>
        <strong>Клиенты скоро оставят отзывы</strong>
        <p style={mutedStyle}>После завершения заявки отзыв появится здесь.</p>
      </article>
    );
  }

  const review = reviews[visible % reviews.length];

  return (
    <div style={reviewCarouselStyle}>
      <article style={{ ...reviewCardStyle, opacity: animating ? 0 : 1, transform: animating ? "translateX(-30px)" : "translateX(0)" }}>
        <div style={starsStyle}>{"★".repeat(review.rating)}</div>
        <strong>{review.User?.email?.split("@")[0] || "Клиент"}</strong>
        <p style={mutedStyle}>{review.comment}</p>
      </article>
      {reviews.length > 1 && (
        <>
          <button style={{ ...carouselButtonStyle, left: "10px" }} onClick={() => onChange(visible - 1)}>‹</button>
          <button style={{ ...carouselButtonStyle, right: "10px" }} onClick={() => onChange(visible + 1)}>›</button>
          <div style={reviewDotsStyle}>
            {reviews.map((reviewItem, index) => (
              <button key={reviewItem.id} onClick={() => onChange(index)} style={{ ...dotStyle, background: visible === index ? "#ffb800" : "rgba(255,255,255,0.3)" }} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// индикатор загрузки
function Loader() {
  return <div style={loaderStyle}>{[0, 1, 2].map((i) => <div key={i} style={{ ...loaderDotStyle, animationDelay: `${i * 0.15}s` }} />)}</div>;
}

const formatPrice = (service) => `${Number(service.priceMin).toLocaleString("ru-RU")}₽–${Number(service.priceMax).toLocaleString("ru-RU")}₽`;

const pageStyle = { maxWidth: "1180px", margin: "0 auto", display: "grid", gap: "18px", animation: "pageFadeIn 0.35s ease forwards" };
const cardStyle = { background: "#f8fafb", border: "1px solid #cfd5d8", borderTop: "6px solid #ffb800", borderRadius: "8px", padding: "24px", color: "#050505", boxShadow: "0 10px 26px rgba(0,0,0,0.07)" };
const titleStyle = { color: "#050505", fontSize: "30px" };
const mutedStyle = { color: "#3f4548", marginTop: "6px" };
const gridStyle = { marginTop: "18px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" };
const serviceCardStyle = { background: "#ffffff", border: "1px solid #cfd5d8", borderRadius: "6px", padding: "16px", display: "flex", justifyContent: "space-between", gap: "12px", color: "#050505", boxShadow: "0 6px 18px rgba(0,0,0,0.05)" };
const priceStyle = { color: "#f5b400", whiteSpace: "nowrap" };
const aboutStyle = { display: "grid", gap: "20px", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", alignItems: "center" };
const carouselStyle = { height: "420px", marginTop: "16px", borderRadius: "8px", overflow: "hidden", position: "relative", background: "#d9dee1", boxShadow: "0 18px 38px rgba(0,0,0,0.12)" };
const slideStyle = { width: "100%", height: "100%", position: "relative", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", transition: "opacity 0.5s ease, transform 0.5s ease" };
const carouselImageStyle = { width: "100%", height: "100%", objectFit: "cover", display: "block" };
const carouselButtonStyle = { position: "absolute", top: "50%", transform: "translateY(-50%)", background: "rgba(0,0,0,0.5)", color: "white", border: "none", borderRadius: "999px", width: "36px", height: "36px", cursor: "pointer", fontSize: "18px" };
const dotsStyle = { position: "absolute", bottom: "12px", left: 0, right: 0, display: "flex", justifyContent: "center", gap: "8px" };
const dotStyle = { width: "8px", height: "8px", borderRadius: "999px", border: "none", cursor: "pointer", transition: "background 0.3s", padding: 0 };
const reviewCarouselStyle = { marginTop: "18px", minHeight: "190px", position: "relative", borderRadius: "8px", overflow: "hidden", background: "#ffffff", border: "1px solid #cfd5d8" };
const reviewCardStyle = { minHeight: "190px", background: "#ffffff", borderRadius: "8px", padding: "28px 56px", color: "#050505", transition: "opacity 0.5s ease, transform 0.5s ease", display: "flex", flexDirection: "column", justifyContent: "center" };
const starsStyle = { color: "#f5b400", fontSize: "22px", marginBottom: "8px" };
const reviewDotsStyle = { position: "absolute", bottom: "12px", left: 0, right: 0, display: "flex", justifyContent: "center", gap: "8px" };
const loaderStyle = { display: "flex", gap: "8px", justifyContent: "center", marginTop: "60px" };
const loaderDotStyle = { width: "10px", height: "10px", borderRadius: "999px", background: "#ffb800", animation: "dotBounce 0.7s ease infinite" };
const moreButtonStyle = { marginTop: "18px", background: "#ffb800", border: "none", borderRadius: "6px", padding: "12px 16px", fontWeight: "bold", cursor: "pointer", color: "#050505" };
const overlayStyle = { position: "fixed", inset: 0, background: "rgba(17,24,39,0.38)", zIndex: 1000, display: "flex", justifyContent: "center", alignItems: "center" };
const modalStyle = { background: "#ffffff", border: "1px solid #cfd5d8", borderRadius: "8px", padding: "32px", minWidth: "420px", maxWidth: "560px", width: "90%", maxHeight: "80vh", overflow: "auto", boxShadow: "0 24px 60px rgba(0,0,0,0.22)" };
const modalHeadStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" };
const modalTitleStyle = { color: "#050505", fontSize: "22px", fontWeight: "bold" };
const closeStyle = { background: "transparent", border: "none", color: "#9ca3af", fontSize: "20px", cursor: "pointer" };
const modalListStyle = { display: "grid", gap: "12px" };
