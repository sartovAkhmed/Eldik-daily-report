import { NavLink, Outlet } from "react-router-dom";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

interface AppLayoutProps {
  children?: ReactNode;
}

const iconProps: React.SVGProps<SVGSVGElement> = {
  viewBox: "0 0 20 20",
  width: 20,
  height: 20,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round", // вместо строки, просто одно из допустимых
  strokeLinejoin: "round", // тоже
};

const navItems = [
  {
    to: "/",
    label: "Конструктор отчёта",
    icon: (
      <svg {...iconProps} viewBox="0 0 20 20">
        <rect x="3" y="3" width="5" height="5" />
        <rect x="12" y="3" width="5" height="5" />
        <rect x="3" y="12" width="5" height="5" />
        <rect x="12" y="12" width="5" height="5" />
      </svg>
    ),
  },
  {
    to: "/reports",
    label: "Список отчётов",
    icon: (
      <svg {...iconProps} viewBox="0 0 20 20">
        <path d="M5 4h10v12H5z" />
        <path d="M7 7h6M7 10h6M7 13h4" />
      </svg>
    ),
  },
  {
    to: "/analytics",
    label: "Аналитика",
    icon: (
      <svg {...iconProps} viewBox="0 0 20 20">
        <path d="M4 12.5 8 9l3 3 5-5" />
        <path d="M4 15h12" />
      </svg>
    ),
  },
  {
    to: "/split",
    label: "Складчина",
    icon: (
      <svg {...iconProps} viewBox="0 0 20 20">
        <circle cx="6" cy="6" r="3" />
        <circle cx="14" cy="6" r="3" />
        <circle cx="10" cy="14" r="3" />
        <path d="M8 7.5 9 12M12 7.5 11 12" />
      </svg>
    ),
  },
  {
    to: "/help",
    label: "Справка",
    icon: (
      <svg {...iconProps} viewBox="0 0 20 20">
        <path d="M10 14v-.5c0-1.5 2-1.5 2-3.5a2 2 0 1 0-4 0" />
        <circle cx="10" cy="4.5" r="0.75" fill="currentColor" />
        <circle cx="10" cy="16" r="0.5" fill="currentColor" />
      </svg>
    ),
  },
];

export const AppLayout = ({ children }: AppLayoutProps) => {
  const [isNavOpen, setNavOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setNavOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleNav = () => setNavOpen((prev) => !prev);
  const closeNav = () => setNavOpen(false);

  return (
    <div className={isNavOpen ? "app-shell app-shell--menu-open" : "app-shell"}>
      <header className="app-header">
        <div className="app-header__content">
          <div className="app-header__top">
            <div>
              <h1 className="page__title">Ежедневный отчёт по выручке</h1>
              <p className="app-header__subtitle">
                Прозрачные цифры без серверов и ботов, прямо в браузере.
              </p>
            </div>
            <button
              type="button"
              className={
                isNavOpen
                  ? "app-menu-button app-menu-button--open"
                  : "app-menu-button"
              }
              onClick={toggleNav}
              aria-label={isNavOpen ? "Закрыть меню" : "Открыть меню"}
            >
              <span />
              <span />
              <span />
            </button>
          </div>

          <nav className={isNavOpen ? "app-nav app-nav--open" : "app-nav"}>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  isActive
                    ? "app-nav__link app-nav__link--active"
                    : "app-nav__link"
                }
                onClick={closeNav}
              >
                <span className="app-nav__icon" aria-hidden>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      {isNavOpen && <div className="app-nav-overlay" onClick={closeNav} />}
      <main className="page">{children ?? <Outlet />}</main>
    </div>
  );
};
