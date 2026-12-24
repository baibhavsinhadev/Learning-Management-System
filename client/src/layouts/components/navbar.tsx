import { useEffect, useRef, useState } from "react";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { LogOutIcon, ChevronDownIcon, ArrowUpRightIcon } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";

import LogoutModal from "@/features/auth/components/logout-modal.tsx";
import NAV_LINKS from "@/data/navbar";
import useAuth from "@/hooks/use-auth";

gsap.registerPlugin(useGSAP);

export default function Navbar() {
  const { user, openAuthModal, logout, isAuthLoading } = useAuth();
  const { pathname } = useLocation();
  const links = NAV_LINKS.filter(
    ({ href }) =>
      href !== "/instructor" ||
      user?.role === "instructor" ||
      user?.role === "admin",
  );

  const [open, setOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLButtonElement>(null);

  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const previousLeft = useRef<number | null>(null);

  useGSAP(
    () => {
      const nav = navRef.current;
      const indicator = indicatorRef.current;

      if (!nav || !indicator) return;

      const updateIndicator = (animate = true) => {
        const activeLink = nav.querySelector<HTMLElement>(
          '[aria-current="page"]',
        );

        gsap.killTweensOf(indicator);

        if (!activeLink || nav.clientWidth === 0) {
          gsap.set(indicator, { opacity: 0 });
          previousLeft.current = null;
          return;
        }

        const left = activeLink.offsetLeft;
        const right = nav.clientWidth - left - activeLink.offsetWidth;

        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;

        if (previousLeft.current === null || !animate || reducedMotion) {
          gsap.set(indicator, {
            left,
            right,
            opacity: 1,
          });

          previousLeft.current = left;
          return;
        }

        const currentLeft = Number(gsap.getProperty(indicator, "left"));
        const movingRight = left > currentLeft;

        gsap.set(indicator, { opacity: 1 });

        const timeline = gsap.timeline({
          defaults: {
            ease: "power3.out",
            overwrite: "auto",
          },
        });

        if (movingRight) {
          timeline.to(
            indicator,
            {
              right,
              duration: 0.28,
            },
            0,
          );

          timeline.to(
            indicator,
            {
              left,
              duration: 0.42,
            },
            0.09,
          );
        } else {
          timeline.to(
            indicator,
            {
              left,
              duration: 0.28,
            },
            0,
          );

          timeline.to(
            indicator,
            {
              right,
              duration: 0.42,
            },
            0.09,
          );
        }

        previousLeft.current = left;
      };

      updateIndicator();

      const observer = new ResizeObserver(() => {
        updateIndicator(false);
      });

      observer.observe(nav);

      nav.querySelectorAll("a").forEach((link) => {
        observer.observe(link);
      });

      return () => {
        observer.disconnect();
        gsap.killTweensOf(indicator);
      };
    },
    {
      scope: navRef,
      dependencies: [user],
    },
  );

  useGSAP(
    () => {
      const nav = navRef.current;
      const indicator = indicatorRef.current;

      if (!nav || !indicator) return;

      const activeLink = nav.querySelector<HTMLElement>(
        '[aria-current="page"]',
      );

      gsap.killTweensOf(indicator);

      if (!activeLink || nav.clientWidth === 0) {
        gsap.set(indicator, { opacity: 0 });
        previousLeft.current = null;
        return;
      }

      const left = activeLink.offsetLeft;
      const right = nav.clientWidth - left - activeLink.offsetWidth;

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (previousLeft.current === null || reducedMotion) {
        gsap.set(indicator, {
          left,
          right,
          opacity: 1,
        });

        previousLeft.current = left;
        return;
      }

      const currentLeft = Number(gsap.getProperty(indicator, "left"));
      const movingRight = left > currentLeft;

      const leadingEdge = movingRight ? "right" : "left";
      const trailingEdge = movingRight ? "left" : "right";

      gsap.set(indicator, { opacity: 1 });

      gsap
        .timeline({
          defaults: {
            ease: "power3.out",
            overwrite: "auto",
          },
        })
        .to(
          indicator,
          {
            [leadingEdge]: movingRight ? right : left,
            duration: 0.28,
          },
          0,
        )
        .to(
          indicator,
          {
            [trailingEdge]: movingRight ? left : right,
            duration: 0.42,
          },
          0.09,
        );

      previousLeft.current = left;
    },
    {
      scope: navRef,
      dependencies: [pathname],
    },
  );

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        avatarRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleLogout = () => {
    setOpen(false);
    setIsLogoutModalOpen(true);
  };

  return (
    <>
      <header className="floating-navbar-wrapper">
        <div className="floating-navbar">
          {/* Brand */}
          <Link
            to="/"
            className="navbar-logo group"
            aria-label="GreatSkills home"
          >
            <img src="/logo.svg" alt="" className="navbar-logo-icon" />

            <span className="navbar-brand">GreatSkills</span>
          </Link>

          {/* Desktop Navigation */}
          {user && (
            <nav
              ref={navRef}
              aria-label="Main navigation"
              className="navbar-links"
            >
              {/* Elastic Indicator */}
              <span
                ref={indicatorRef}
                aria-hidden="true"
                className="navbar-indicator"
              />

              {links.map(({ label, href }) => (
                <NavLink
                  key={href}
                  to={href}
                  end={href === "/"}
                  className={({ isActive }) =>
                    `navbar-link ${isActive ? "navbar-link-active" : ""}`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          )}

          {/* Right Section */}
          <div className="flex shrink-0 items-center gap-2">
            {isAuthLoading ? (
              <span role="status" className="text-xs text-zinc-500">
                Loading…
              </span>
            ) : user ? (
              <div ref={menuRef} className="relative">
                {/* Avatar */}
                <button
                  ref={avatarRef}
                  type="button"
                  onClick={() => setOpen((prev) => !prev)}
                  aria-label="Toggle account menu"
                  aria-expanded={open}
                  aria-controls="account-dropdown"
                  className={`navbar-avatar-trigger ${open ? "bg-zinc-100" : ""}`}
                >
                  <span className="navbar-avatar">
                    {user.name.charAt(0).toUpperCase()}
                  </span>

                  <ChevronDownIcon
                    className={`hidden size-3.5 text-secondary/50 transition-transform duration-300 motion-reduce:transition-none sm:block ${open ? "rotate-180" : ""}`}
                  />
                </button>

                {/* Profile Dropdown */}
                <div
                  id="account-dropdown"
                  inert={!open}
                  aria-hidden={!open}
                  className={`navbar-dropdown ${
                    open ? "navbar-dropdown-open" : ""
                  }`}
                >
                  {/* User Information */}
                  <div className="navbar-user-info">
                    <span className="navbar-avatar size-10">
                      {user.name.charAt(0).toUpperCase()}
                    </span>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-secondary">
                        {user.name}
                      </p>

                      <p className="truncate text-xs text-zinc-500">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  {/* Navigation Links */}
                  <div className="p-1.5">
                    {links.map(({ label, href, icon: Icon }) => (
                      <NavLink
                        key={href}
                        to={href}
                        end={href === "/"}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          `navbar-dropdown-item ${
                            isActive ? "navbar-dropdown-item-active" : ""
                          }`
                        }
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{label}</span>
                      </NavLink>
                    ))}
                  </div>

                  {/* Sign Out */}
                  <div className="border-t border-zinc-100 p-1.5">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="navbar-logout"
                    >
                      <LogOutIcon className="size-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Sign In */}
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="navbar-signin"
                >
                  Sign In
                </button>

                {/* Get Started */}
                <button
                  type="button"
                  onClick={() => openAuthModal("register")}
                  className="navbar-cta group"
                >
                  <span>Get Started</span>

                  <ArrowUpRightIcon className="hidden size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none sm:block" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {user && isLogoutModalOpen && (
        <LogoutModal
          onClose={() => setIsLogoutModalOpen(false)}
          onConfirm={logout}
        />
      )}
    </>
  );
}
