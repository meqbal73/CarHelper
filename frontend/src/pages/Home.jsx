import React from "react";
import { useNavigate } from "react-router-dom";
import { Image, Car, Wrench, Stethoscope } from "lucide-react";
import { useTranslation } from "react-i18next";
import InteractiveCar from "../components/InteractiveCar";

/** Landing page with a card for each AI service. */
export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const services = [
    { title: t("imageAnalysis"), body: t("imageAnalysisDesc"), icon: <Image size={38} />, path: "/image", color: "blue" },
    { title: t("problemAnalysis"), body: t("problemAnalysisDesc"), icon: <Stethoscope size={38} />, path: "/symptoms", color: "blue" },
    { title: t("carValuation"), body: t("carValuationDesc"), icon: <Car size={38} />, path: "/resale", color: "purple" },
    { title: t("repairCost"), body: t("repairCostDesc"), icon: <Wrench size={38} />, path: "/repair", color: "orange" }
  ];

  return (
    <main className="home-page">
      <section className="hero-section">
        <h1>
          {t("heroTitle1")}
          <span>{t("heroTitle2")}</span>
        </h1>
        <p>{t("heroDesc")}</p>
      </section>

      <InteractiveCar />

      <section className="services-title">
        <h2>{t("services")}</h2>
        <p>{t("servicesDesc")}</p>
      </section>

      <section className="services-grid four-services">
        {services.map((service) => (
          <button key={service.path} className="service-card" onClick={() => navigate(service.path)}>
            <div className={`service-icon ${service.color}`} aria-hidden="true">
              {service.icon}
            </div>
            <h3>{service.title}</h3>
            <p>{service.body}</p>
          </button>
        ))}
      </section>

      <footer className="site-footer">{t("developedBy")}</footer>
    </main>
  );
}
