import { useState, useEffect, type MouseEvent } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About Me', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Tech Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    const targetId = href.slice(1);
    const target = document.getElementById(targetId);
    if (!target) return;

    event.preventDefault();
    setMobileOpen(false);
    window.history.replaceState(null, '', href);

    // Keep the smooth, direct scroll. The scroll spy updates the active link
    // as the destination reaches the navbar's activation line.
    const header = document.querySelector('header');
    const headerOffset = header instanceof HTMLElement ? header.offsetHeight + 12 : 88;
    const targetTop = target.getBoundingClientRect().top + window.scrollY - headerOffset;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  useEffect(() => {
    const updateActiveSection = () => {
      setScrolled(window.scrollY > 24);

      const header = document.querySelector('header');
      const activationLine = (header instanceof HTMLElement ? header.offsetHeight : 76) + 24;
      let currentSection = 'home';

      // The last section whose top has crossed the activation line is active.
      // This works in both directions and avoids highlighting the destination
      // before the smooth scroll has actually reached it.
      for (const link of navLinks) {
        const sectionId = link.href.slice(1);
        const section = document.getElementById(sectionId);
        if (section && section.getBoundingClientRect().top <= activationLine) {
          currentSection = sectionId;
        }
      }

      // Ensure the final navigation item can become active at the bottom of
      // the document, even when its section is shorter than the viewport.
      const atPageBottom = window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atPageBottom) currentSection = 'contact';

      setActiveSection((previous) => previous === currentSection ? previous : currentSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#080808]/80 backdrop-blur-xl border-b border-[#292029]/70 py-3.5'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
        {/* Left: Minimal Glowing Pink Bow Logo + Shagun Raj */}
        <a
          href="#home"
          onClick={(event) => handleNavClick(event, '#home')}
          className="flex items-center gap-3 group focus:outline-none"
          aria-label="Shagun Raj Home"
        >
          <div className="relative flex items-center justify-center w-9 h-9">
            <div className="absolute inset-0 rounded-full bg-[#FF168F]/20 blur-md group-hover:bg-[#FF168F]/35 transition-colors" />
            <svg
              viewBox="0 0 40 32"
              className="w-8 h-7 relative z-10 drop-shadow-[0_0_8px_rgba(255,22,143,0.75)]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Left loop */}
              <path
                d="M19 15C14 8 5 6 4 13C3 20 12 20 19 16"
                stroke="#FF168F"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="rgba(255,22,143,0.12)"
              />
              {/* Right loop */}
              <path
                d="M21 15C26 8 35 6 36 13C37 20 28 20 21 16"
                stroke="#FF168F"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="rgba(255,22,143,0.12)"
              />
              {/* Left tail */}
              <path
                d="M18 17L11 28L16 25L19 18"
                stroke="#FF4EAE"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Right tail */}
              <path
                d="M22 17L29 28L24 25L21 18"
                stroke="#FF4EAE"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Center knot */}
              <circle
                cx="20"
                cy="15.5"
                r="2.6"
                fill="#111111"
                stroke="#FF4EAE"
                strokeWidth="1.8"
              />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight text-[#F5F5F5] group-hover:text-white transition-colors">
            Shagun Raj
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => {
            const isActive = activeSection === link.href.slice(1);
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => handleNavClick(event, link.href)}
                className={`relative text-sm font-medium transition-colors duration-200 py-1 ${
                  isActive
                    ? 'text-[#FF168F]'
                    : 'text-[#F5F5F5]/80 hover:text-[#F5F5F5]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#FF168F] shadow-[0_0_8px_#FF168F]" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right CTA */}
        <div className="hidden md:flex items-center">
          <a
            href="#contact"
            onClick={(event) => handleNavClick(event, '#contact')}
            className="pink-glow-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white"
          >
            <span>Let&apos;s connect</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg border border-[#292029] bg-[#111111]/80 text-[#F5F5F5] hover:border-[#FF168F]/60 transition-colors"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#080808]/95 backdrop-blur-xl border-b border-[#292029] px-6 py-5 space-y-3">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(event) => handleNavClick(event, link.href)}
              className={`block py-2 text-base font-medium transition-colors ${
                activeSection === link.href.slice(1)
                  ? 'text-[#FF168F]'
                  : 'text-[#F5F5F5]/85 hover:text-[#FF168F]'
              }`}
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contact"
            onClick={(event) => handleNavClick(event, '#contact')}
            className="pink-glow-btn mt-3 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-white"
          >
            <span>Let&apos;s connect</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      )}
    </header>
  );
}
