"use client";

import mixpanel from "mixpanel-browser";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import RegistrationForm from "@/components/RegistrationForm/RegistrationForm";
import ContactForm from "@/components/ContactForm/ContactForm";
import Modal from "@/components/Modal/Modal";
import Logo from "@/components/Logo/Logo";

const navLinks = [
  { href: "/events/", label: "Events", showAlert: true },
  { href: "/shop/", label: "Shop", showAlert: false },
  { href: "/owner-resources/", label: "Owner Resources", showAlert: false },
] as const;

const HOME_SCROLL_LIGHT_THRESHOLD_PX = 500;

const contactNavClassMobile =
  "block w-full rounded-md px-3 py-3 text-left text-lg font-semibold uppercase tracking-wide text-neutral-900 transition-colors hover:bg-neutral-200";

const Header = ({ showEventsAlert }: { showEventsAlert: boolean }) => {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [homeScrollLight, setHomeScrollLight] = useState(true);

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => {
      setHomeScrollLight(window.scrollY < HOME_SCROLL_LIGHT_THRESHOLD_PX);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  // const useLightBrand = isHome && homeScrollLight;
  const useLightBrand = false;
  const desktopNavTone = useLightBrand ? "text-white" : "text-black";
  const desktopNavLinkClass = `relative font-bold uppercase opacity-100 transition-opacity hover:opacity-70 ${desktopNavTone}`;
  const desktopNavButtonClass = `${desktopNavLinkClass} cursor-pointer`;
  const [menuOpen, setMenuOpen] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    if (menuOpen || registrationOpen || contactOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, registrationOpen, contactOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isHeaderFixed = false;

  if (pathname.startsWith("/admin")) return null;

  return (
    <header
      className={`${
        isHeaderFixed ? "fixed" : "sticky"
      } top-0 left-0 z-50 w-full transition-colors duration-200 backdrop-blur-[2px] ${
        useLightBrand ? "bg-transparent" : "bg-background"
      }`}
    >
      <div className="flex max-w-8xl mx-auto items-center justify-between px-6 py-2 md:px-9 md:py-4">
        <Link
          href="/"
          className="flex shrink-0 items-center"
          onClick={() => mixpanel.track("Header Logo Click")}
        >
          <Logo
            theme={useLightBrand ? "white" : "black"}
            className="w-40 md:w-50"
          />
        </Link>

        <div className="flex items-center gap-3 md:gap-8">
          <nav
            className="hidden items-center gap-8 md:flex"
            aria-label="Main navigation"
          >
            {navLinks.map(({ href, label, showAlert }) => (
              <Link
                key={href + label}
                href={href}
                className={desktopNavLinkClass}
                onClick={() =>
                  mixpanel.track("Desktop Header Nav Click", {
                    "Nav Item": label,
                  })
                }
              >
                {label}
                {showAlert && showEventsAlert && (
                  <span
                    className="absolute top-0 -right-2 flex h-2 w-2"
                    aria-hidden
                  >
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-(--red) opacity-75 [animation-duration:2.5s]" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-(--red)" />
                  </span>
                )}
              </Link>
            ))}

            <button
              type="button"
              className={desktopNavButtonClass}
              onClick={() => {
                setContactOpen(true);
                mixpanel.track("Desktop Header Contact Modal Open");
              }}
            >
              Contact
            </button>
          </nav>

          <button
            type="button"
            onClick={() => {
              setRegistrationOpen(true);
              mixpanel.track("Desktop Header Register Modal Click");
            }}
            className={`shrink-0 ${desktopNavButtonClass}`}
          >
            Register
          </button>

          <button
            type="button"
            className="flex h-11 w-11 shrink-0 items-center justify-center cursor-pointer md:hidden"
            onClick={() => {
              setMenuOpen(true);
              mixpanel.track("Mobile Header Menu Open");
            }}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label="Open menu"
          >
            <svg
              className={`h-6 w-6 ${desktopNavTone}`}
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            </svg>
          </button>
        </div>
      </div>

      <Modal
        open={registrationOpen}
        onClose={() => {
          setRegistrationOpen(false);
          mixpanel.track("Desktop Header Register Modal Close");
        }}
        id="registration-dialog"
        ariaLabelledBy="header-reg-heading"
        backdropAriaLabel="Close registration"
        panelClassName="max-h-[min(90vh,600px)] max-w-2xl"
      >
        <RegistrationForm idPrefix="header-reg-" />
      </Modal>

      <Modal
        open={contactOpen}
        onClose={() => {
          setContactOpen(false);
          mixpanel.track("Desktop Header Contact Modal Close");
        }}
        id="contact-dialog"
        ariaLabelledBy="header-contact-heading"
        backdropAriaLabel="Close contact form"
        panelClassName="max-h-[min(90vh,36rem)] max-w-lg"
      >
        <ContactForm idPrefix="header-contact-" className="scroll-mt-0 p-0" />
      </Modal>

      {/* Mobile menu */}
      <div
        id="mobile-nav"
        className={`fixed inset-0 z-100 h-screen md:hidden ${
          menuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!menuOpen}
      >
        <button
          type="button"
          className={`absolute inset-0 transition-opacity duration-200 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => {
            setMenuOpen(false);
            mixpanel.track("Mobile Header Menu Close");
          }}
          aria-label="Close menu"
          tabIndex={menuOpen ? 0 : -1}
        />

        <nav
          className={`absolute right-0 top-0 flex h-full w-[min(100%,20rem)] flex-col border-l border-neutral-200 bg-[#f4f3f2] shadow-xl transition-transform duration-200 ease-out ${
            menuOpen ? "translate-x-0" : "translate-x-full"
          }`}
          aria-label="Mobile navigation"
        >
          <div className="flex items-center justify-end border-b border-neutral-100 p-6">
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center cursor-pointer hover:bg-neutral-200"
              onClick={() => {
                setMenuOpen(false);
                mixpanel.track("Mobile Header Menu Close");
              }}
              aria-label="Close menu"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18 18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <ul className="flex flex-col gap-1 p-4">
            {navLinks.map(({ href, label, showAlert }) => (
              <li key={href + label}>
                <Link
                  href={href}
                  className="relative block rounded-md px-3 py-3 text-lg font-semibold uppercase tracking-wide text-neutral-900 transition-colors hover:bg-neutral-200"
                  onClick={() => {
                    setMenuOpen(false);
                    mixpanel.track("Mobile Header Nav Click", {
                      "Nav Item": label,
                    });
                  }}
                >
                  {label}
                  {showAlert && showEventsAlert && (
                    <span
                      className="absolute top-2 left-0 flex h-2 w-2"
                      aria-hidden
                    >
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-(--red) opacity-75 [animation-duration:2.5s]" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-(--red)" />
                    </span>
                  )}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                className={contactNavClassMobile}
                onClick={() => {
                  setMenuOpen(false);
                  setContactOpen(true);
                  mixpanel.track("Mobile Header Contact Modal Open");
                }}
              >
                Contact
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
