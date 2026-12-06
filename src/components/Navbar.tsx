import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface NavbarProps {
  activeSection: string;
  onSelectSection: (id: string) => void;
  onLogoClick: () => void;
}

const navLinks = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'tentang-saya', label: 'Tentang Saya' },
  { id: 'pengalaman', label: 'Pengalaman' },
  { id: 'portofolio', label: 'Portofolio' },
  { id: 'keahlian', label: 'Keahlian' },
];

export function Navbar({ activeSection, onSelectSection, onLogoClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    onSelectSection(id);
    if (id === 'beranda') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'liquid-glass-header'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4 lg:px-10">
        {/* Zone 1: Single-line Brand Wordmark (opens PIN / Editor) */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onLogoClick();
          }}
          aria-label="AZRIL — Masuk ke Halaman Editor"
          className="cursor-pointer font-display text-xl font-bold tracking-tight whitespace-nowrap text-[#F5F7EF] shrink-0 transition-opacity hover:opacity-85"
        >
          AZRIL<span className="text-[#B5D45D]">.</span>
        </button>

        {/* Zone 2: 5 Single-Line Text Links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 md:flex"
        >
          {navLinks.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`relative py-1 text-sm whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'font-semibold text-[#B5D45D] drop-shadow-[0_0_10px_rgba(181,212,93,0.45)]'
                    : 'font-medium text-[#A1AA9B] hover:text-[#F5F7EF]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute right-0 -bottom-0.5 left-0 h-[2px] origin-left rounded-full bg-[#B5D45D] transition-transform duration-200 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#kontak"
            aria-current={activeSection === 'kontak' ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('kontak');
            }}
            className={`hidden min-h-[40px] items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 md:inline-flex ${
              activeSection === 'kontak'
                ? 'bg-[#84CC16] text-[#101510] ring-2 ring-[#DCECB8]/70 shadow-[0_0_20px_rgba(132,204,22,0.45)]'
                : 'bg-[#B5D45D] text-[#101510] hover:bg-[#DCECB8]'
            }`}
          >
            Kontak
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="liquid-glass-subtle liquid-glass-interactive inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#F5F7EF] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Navigasi seluler"
            className="liquid-glass-modal border-x-0 border-b px-6 py-4 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {[...navLinks, { id: 'kontak', label: 'Kontak' }].map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#171A17] text-[#B5D45D]'
                        : 'text-[#F5F7EF] hover:bg-[#171A17]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="font-mono text-xs text-[#B5D45D]">Aktif</span>
                    )}
                  </a>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
