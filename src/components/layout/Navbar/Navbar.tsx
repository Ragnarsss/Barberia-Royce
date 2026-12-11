import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import styles from "./Navbar.module.css";
import { BrandMark } from "@/components/common/BrandMark/BrandMark";
import { useNavbarScroll } from "@/hooks/useNavbarScroll";
import { useLenisInstance } from "@/hooks/useLenisContext";
import { getNavRoutes } from "@/config/routes";
import { useBookingUrl } from "@/branch/useBookingUrl";
import { trackReserve } from "@/analytics/track";
import { SITE } from "@/config/constants";
import { MEDIA } from "@/config/breakpoints";
import { BranchSwitcher } from "@/components/layout/BranchSwitcher/BranchSwitcher";
import { useBranch } from "@/branch/useBranch";
import { logoTarget } from "./logoTarget";

export const Navbar = () => {
  const bookingUrl = useBookingUrl();
  const { branch, source } = useBranch();
  const { isScrolled } = useNavbarScroll();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const lenis = useLenisInstance();

  // Cerrar menú móvil automáticamente cuando la ventana cruza a escritorio (solo al cruzar el corte, no en cada resize).
  // La barra completa empieza en 1280 px: por debajo no cabe con el control de sucursal y se mantiene la hamburguesa (BR-105).
  useEffect(() => {
    const desktop = window.matchMedia?.(MEDIA.xl);
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMobileMenuOpen(false);
      }
    };

    desktop?.addEventListener("change", handleChange);
    return () => desktop?.removeEventListener("change", handleChange);
  }, []);

  // El logo lleva a la portada de la sucursal elegida; en La Serena, con el hero completo (BR-128).
  const logo = logoTarget({ branch, source });

  function handleLogoClick(e: React.MouseEvent<HTMLAnchorElement>) {
    setIsMobileMenuOpen(false);

    // Ya en una portada sin secuencia: scroll suave arriba, sin navegar. En La Serena el Link navega a la misma ruta con
    // la marca (React Router reemplaza la entrada) y el hero salta a su final. En otra página, Link navega y
    // ScrollToTop (o el hero) se encarga del scroll.
    if (location.pathname === logo.to && !logo.state) {
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.5 });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }

  // Elegir sucursal desde el menú móvil lo cierra, y el botón que abrió el selector queda dentro del menú, ya inerte:
  // el foco no puede volver a él y se perdería en <body> (WCAG 2.4.3). Va al botón de la hamburguesa, que sigue a la
  // vista. Se hace en un efecto, que corre después de que el diálogo se desmonta e intenta devolver el foco (BR-134).
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const focusMenuButtonOnClose = useRef(false);

  useEffect(() => {
    if (isMobileMenuOpen || !focusMenuButtonOnClose.current) return;
    focusMenuButtonOnClose.current = false;
    menuButtonRef.current?.focus();
  }, [isMobileMenuOpen]);

  function handleBranchSelect() {
    focusMenuButtonOnClose.current = true;
    setIsMobileMenuOpen(false);
  }

  const navLinks = getNavRoutes();

  return (
    <nav
      className={`${styles.navbar} ${isScrolled ? styles.scrolled : ""}`}
      role="navigation"
      aria-label="Navegación principal"
    >
      <div className={styles.container}>
        <Link to={logo.to} state={logo.state} className={styles.logo} onClick={handleLogoClick} aria-label="Ir a la página de inicio">
          <BrandMark title={SITE.name} className={styles.logoImage} />
          {/* En móvil la marca va en texto, en dos líneas, en vez del logo (BR-061) */}
          <span className={styles.logoWordmark} aria-hidden="true" data-wordmark>
            <span className={styles.logoName}>{SITE.brand.name}</span>
            <span className={styles.logoPrefix}>{SITE.brand.prefix}</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className={styles.navLinks}>
          {navLinks.map((link, index) => (
            <div key={link.path} style={{ display: "contents" }}>
              <NavLink
                to={link.path}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.active : ""}`
                }
              >
                {link.label}
              </NavLink>
              {index < navLinks.length - 1 && (
                <span className={styles.separator}>|</span>
              )}
            </div>
          ))}
        </div>

        <div className={styles.actions}>
          {/* La barra completa, desde 1280 px; en móvil el control va dentro del menú */}
          <BranchSwitcher className={styles.desktopSwitch} />
          <a
            className={styles.ctaButton}
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={trackReserve("navbar")}
          >
            Agendar Sesión
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          ref={menuButtonRef}
          className={styles.mobileMenuButton}
          onClick={() => setIsMobileMenuOpen((open) => !open)}
          aria-label={isMobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          <span className={styles.hamburger}></span>
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        id="mobile-navigation"
        className={`${styles.mobileMenu} ${isMobileMenuOpen ? styles.open : ""
          }`}
        inert={!isMobileMenuOpen}
      >
        {navLinks.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `${styles.mobileNavLink} ${isActive ? styles.active : ""}`
            }
            onClick={() => setIsMobileMenuOpen(false)}
          >
            {link.label}
          </NavLink>
        ))}
        <BranchSwitcher roomy className={styles.mobileSwitch} onSelect={handleBranchSelect} />
        <a
          href={bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.ctaButton}
          onClick={() => {
            trackReserve("navbar-movil")();
            setIsMobileMenuOpen(false);
          }}
        >
          Agendar Sesión
        </a>
      </div>
    </nav >
  );
};
