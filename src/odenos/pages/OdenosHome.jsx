import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaTimes,
  FaMoon,
  FaSun,
  FaUtensils,
  FaMusic,
  FaHeart,
  FaArrowRight,
  FaCheckCircle,
  FaInstagram,
  FaFacebookF,
} from "react-icons/fa";
import { BiGridVertical } from "react-icons/bi";
import { useAuth } from "../../context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../../supabase-client";
import logo from "../assets/logo.png";
import interior from "../assets/interior.png";
import openmic from "../assets/openmic.png";

import "../styles/Odenos.scss";

const heroWords = [
  "odenos.greatFood",
  "odenos.goodVibes",
  "odenos.liveMusic",
  "odenos.greatMemories",
  "Odeno's",
];

const features = [
  {
    icon: FaUtensils,
    title: "odenos.greatFood",
    description:
      "odenos.foodDescription",
  },
  {
    icon: FaMusic,
    title: "odenos.entertainment",
    description:
      "odenos.entertainmentDescription",
  },
  {
    icon: FaHeart,
    title: "odenos.goodVibes",
    description:
      "odenos.vibesDescription",
  },
];

const navigation = [
  { label: "odenos.home", href: "#home" },
  { label: "odenos.experience", href: "#experience" },
  { label: "odenos.about", href: "#about" },
  { label: "odenos.events", href: "#events" },
  { label: "odenos.contact", href: "#contact" },
];

function Reveal({ children, className = "", delay = 0 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 45 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.8,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

function SectionHeading({ eyebrow, title }) {
  return (
    <Reveal className="odenos-section-title">
      <p className="odenos-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <div className="odenos-title-line" />
    </Reveal>
  );
}

export default function OdenosHome() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();

const { data: profile } = useQuery({
  queryKey: ["odenosProfile", user?.id],
  enabled: !!user?.id,
  queryFn: async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("first_name, last_name")
      .eq("id", user.id)
      .single();

    if (error) throw error;
    return data;
  },
});

const displayName =
  profile?.first_name ||
  user?.user_metadata?.first_name ||
  user?.email?.split("@")[0];
  const isFrench = i18n.language?.startsWith("fr");

  const changeLanguage = () => {
    const language = isFrench ? "en" : "fr";
    i18n.changeLanguage(language);
    localStorage.setItem("appLanguage", language);
  };

  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem("odenos-theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("odenos-theme", darkMode ? "dark" : "light");
    } catch {
      // Theme still works when storage is unavailable.
    }
  }, [darkMode]);

  const [menuOpen, setMenuOpen] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [orderPopup, setOrderPopup] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const closeButtonRef = useRef(null);
  const menuButtonRef = useRef(null);
  const popupRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((current) => (current + 1) % heroWords.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 35);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    if (menuOpen) {
      closeButtonRef.current?.focus();
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (orderPopup) {
      popupRef.current?.focus();
    }
  }, [orderPopup]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        if (menuOpen) {
          setMenuOpen(false);
          menuButtonRef.current?.focus();
        }

        if (orderPopup) {
          setOrderPopup(false);
        }
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen, orderPopup]);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const showOrderPopup = () => {
    setMenuOpen(false);
    setOrderPopup(true);
  };

  return (
    <div lang={isFrench ? "fr" : "en"} className={`odenos-site${darkMode ? " odenos-dark-mode" : ""}`}>
      <header
        className={`odenos-navbar ${
          scrolled ? "odenos-navbar-scrolled" : ""
        }`}
      >
        <a
          href="#home"
          className="odenos-brand"
          aria-label={t("odenos.homeLabel")}
          onClick={closeMenu}
        >
          <img src={logo} alt="Odeno's" />
        </a>

        <div className="odenos-navbar-right">
        {user ? (
  <span className="odenos-account-name">
    {t("nav.hi", { name: displayName })}
  </span>
) : (
  <Link to="/sign-in" className="odenos-nav-return">
    {t("nav.signIn")}
  </Link>
)}
          <Link to="/" className="odenos-nav-return" aria-label={t("odenos.backToG2G")}>
            <span aria-hidden="true">←</span> Gourmet2Go
          </Link>

          <button
            type="button"
            className="odenos-nav-order"
            onClick={showOrderPopup}
          >
            {t("odenos.orderOnline")}
          </button>

          <button
            type="button"
            className="odenos-theme-toggle"
            aria-label={isFrench ? "Switch to English" : "Passer au français"}
            onClick={changeLanguage}
          >
            {isFrench ? "EN" : "FR"}
          </button>

          <button
            type="button"
            className="odenos-theme-toggle"
            aria-label={t("odenos.darkMode")}
            aria-pressed={darkMode}
            onClick={() => setDarkMode((current) => !current)}
          >
            {darkMode ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            className="odenos-menu-button"
            aria-label={t("odenos.openMenu")}
            aria-expanded={menuOpen}
            aria-controls="odenos-navigation"
            onClick={() => setMenuOpen(true)}
          >
            <BiGridVertical />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              className="odenos-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={closeMenu}
            />

            <motion.nav
              id="odenos-navigation"
              className="odenos-drawer"
              aria-label={t("odenos.mainNavigation")}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{
                type: "spring",
                stiffness: 210,
                damping: 28,
              }}
            >
              <button
                ref={closeButtonRef}
                type="button"
                className="odenos-close"
                aria-label={t("odenos.closeMenu")}
                onClick={() => {
                  closeMenu();
                  menuButtonRef.current?.focus();
                }}
              >
                <FaTimes />
              </button>

              <p className="odenos-drawer-eyebrow">
                {t("odenos.discover")}
              </p>

              {navigation.map((item, index) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.08 * index,
                  }}
                >
                  {t(item.label)}
                </motion.a>
              ))}

              <button
                type="button"
                className="odenos-drawer-order"
                onClick={showOrderPopup}
              >
                {t("odenos.orderNow")}  <FaArrowRight />
              </button>

              <span className="odenos-drawer-bottom">
                {t("odenos.tagline")}
              </span>
            </motion.nav>
          </>
        )}
      </AnimatePresence>

      <main>
        <section id="home" className="odenos-hero">
          <div className="odenos-hero-glow" />
          <div className="odenos-hero-pattern" />

          <div className="odenos-hero-content">
            <motion.p
              className="odenos-small-heading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              {t("odenos.welcome")}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 45 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2 }}
            >
              <span className="odenos-hero-prefix">
                {t("odenos.experience")}
              </span>

              <span className="odenos-changing-word">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={wordIndex}
                    initial={{
                      opacity: 0,
                      y: 35,
                      filter: "blur(8px)",
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                    }}
                    exit={{
                      opacity: 0,
                      y: -35,
                      filter: "blur(8px)",
                    }}
                    transition={{ duration: 0.55 }}
                  >
                    {wordIndex === 4 ? "Odeno's" : t(heroWords[wordIndex])}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.h1>

            <motion.div
              className="odenos-animated-line"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
            />

            <motion.p
              className="odenos-hero-description"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.6 }}
            >
              {t("odenos.heroDescription")}
            </motion.p>

            <motion.button
              type="button"
              className="odenos-primary-button"
              onClick={showOrderPopup}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.8 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.97 }}
            >
              {t("odenos.orderNow")}  <FaArrowRight />
            </motion.button>
          </div>

          <a
            className="odenos-scroll-indicator"
            href="#experience"
            aria-label={t("odenos.scrollLabel")}
          >
            <span>{t("odenos.scroll")} </span>
            <span className="odenos-scroll-line" />
          </a>
        </section>

        <section
          id="experience"
          className="odenos-features"
        >
          <SectionHeading
            eyebrow={t("odenos.experienceHeading")}
            title={t("odenos.experienceTitle")}
          />

          <div className="odenos-feature-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <Reveal
                  key={feature.title}
                  className="odenos-feature"
                  delay={index * 0.12}
                >
                  <div className="odenos-feature-icon">
                    <Icon />
                  </div>

                  <h3>{t(feature.title)}</h3>

                  <div className="odenos-feature-line" />

                  <p>{t(feature.description)}</p>
                </Reveal>
              );
            })}
          </div>
        </section>

        <section id="about" className="odenos-about">
          <Reveal className="odenos-about-image">
            <img
              src={interior}
              alt={t("odenos.interiorAlt")}
              loading="lazy"
            />
          </Reveal>

          <Reveal className="odenos-about-content">
            <p className="odenos-eyebrow">
              {t("odenos.aboutHeading")}
            </p>

            <h2>
              {t("odenos.aboutTitle1")}
              <br />
              {t("odenos.aboutTitle2")}
            </h2>

            <div className="odenos-short-line" />

            <p>
              {t("odenos.aboutDescription1")}
            </p>

            <p>
              {t("odenos.aboutDescription2")}
            </p>

            <a
              href="#events"
              className="odenos-dark-button"
            >
              {t("odenos.exploreEvents")}  <FaArrowRight />
            </a>
          </Reveal>
        </section>

        <section id="events" className="odenos-events">
          <SectionHeading
            eyebrow={t("odenos.eventsHeading")}
            title={t("odenos.eventsTitle")}
          />

          <div className="odenos-event-content">
            <Reveal className="odenos-event-image">
              <img
                src={openmic}
                alt={t("odenos.entertainmentAlt")}
                loading="lazy"
              />
            </Reveal>

            <Reveal className="odenos-event-text">
              <p className="odenos-eyebrow">
                {t("odenos.goodTimes")}
              </p>

              <h3>{t("odenos.eventSubtitle")} </h3>

              <div className="odenos-short-line" />

              <p>
                {t("odenos.eventDescription")}
              </p>

              <button
                type="button"
                className="odenos-primary-button"
                onClick={showOrderPopup}
              >
                {t("odenos.orderFavourites")}  <FaArrowRight />
              </button>
            </Reveal>
          </div>
        </section>

        <section id="contact" className="odenos-contact">
          <Reveal>
            <p className="odenos-eyebrow">
              {t("odenos.contactHeading")}
            </p>

            <h2>{t("odenos.contactTitle")} </h2>

            <div className="odenos-short-line" />

            <p>
              {t("odenos.contactDescription")}
            </p>

            <button
              type="button"
              className="odenos-dark-button"
              onClick={showOrderPopup}
            >
              {t("odenos.orderNow")}  <FaArrowRight />
            </button>
          </Reveal>
        </section>
      </main>

      <footer className="odenos-footer">
        <img src={logo} alt={t("odenos.logoAlt")}  />

        <p>{t("odenos.footerText")} </p>

        <div className="odenos-footer-links">
          <a href="#home">{t("odenos.home")} </a>
          <a href="#about">{t("odenos.aboutShort")} </a>
          <a href="#events">{t("odenos.events")} </a>
          <a href="#contact">{t("odenos.contact")} </a>
        </div>

        <p className="odenos-copyright">
          © {new Date().getFullYear()} Odeno's.
          {t("odenos.rights")}
        </p>
      </footer>

      <AnimatePresence>
        {orderPopup && (
          <motion.div
            ref={popupRef}
            className="odenos-order-popup"
            role="dialog"
            aria-modal="false"
            aria-labelledby="odenos-popup-title"
            aria-describedby="odenos-popup-description"
            tabIndex={-1}
            initial={{
              opacity: 0,
              x: 90,
              y: 20,
              scale: 0.95,
            }}
            animate={{
              opacity: 1,
              x: 0,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              x: 90,
              scale: 0.95,
            }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 25,
            }}
          >
            <button
              type="button"
              className="odenos-popup-close"
              aria-label={t("odenos.closePopup")}
              onClick={() => setOrderPopup(false)}
            >
              <FaTimes />
            </button>

            <div className="odenos-popup-top">
              <div className="odenos-popup-icon">
                <FaCheckCircle />
              </div>

              <div>
                <p className="odenos-popup-label">
                  {t("odenos.popupLabel")}
                </p>

                <h3 id="odenos-popup-title">
                  {t("odenos.popupTitle")}
                </h3>
              </div>
            </div>

            <p
              id="odenos-popup-description"
              className="odenos-popup-description"
            >
              {t("odenos.popupDescription")}
            </p>

            <div className="odenos-popup-actions">
              <button
                type="button"
                className="odenos-popup-cancel"
                onClick={() => setOrderPopup(false)}
              >
                {t("odenos.cancel")}
              </button>

              <Link
                to="/"
                className="odenos-popup-confirm"
                onClick={() => setOrderPopup(false)}
              >
                {t("odenos.continue")}  <FaArrowRight />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
