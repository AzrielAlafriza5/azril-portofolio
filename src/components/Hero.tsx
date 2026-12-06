import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, Download } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { HeroSculpture3D } from './HeroSculpture3D';
import { usePortfolioMedia } from '../context/PortfolioMediaContext';

interface HeroProps {
  onOpenCvModal: () => void;
}

const disciplines = [
  '01 — DEVELOPMENT',
  '02 — DESIGN',
  '03 — ARTIFICIAL INTELLIGENCE',
  '04 — INTERNET OF THINGS',
];

export function Hero({ onOpenCvModal }: HeroProps) {
  const { profile } = usePortfolioMedia();
  const [roleIndex, setRoleIndex] = useState(0);
  const [lightPos, setLightPos] = useState({ x: 50, y: 40 });

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % profile.roles.length);
    }, 2600);
    return () => window.clearInterval(interval);
  }, [profile.roles.length]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setLightPos({ x, y });
  };

  const handleExploreClick = () => {
    const el = document.getElementById('portofolio');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="beranda"
      onMouseMove={handleMouseMove}
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#101510] pt-20 pb-5 lg:pt-20 lg:pb-6"
    >
      {/* Original theme mouse-following & studio corner radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(640px circle at ${lightPos.x}% ${lightPos.y}%, rgba(181, 212, 93, 0.09), transparent 65%), radial-gradient(720px circle at 76% 44%, rgba(132, 204, 22, 0.07), rgba(23, 26, 23, 0.25) 48%, transparent 75%)`,
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-6 lg:px-10">
        <div className="my-auto grid grid-cols-1 items-center gap-6 py-2 lg:grid-cols-12 lg:gap-6">
          {/* Left Typographic Column */}
          <div className="lg:col-span-6">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono text-xs font-medium tracking-[0.2em] text-[#B5D45D] sm:text-sm"
            >
              {profile.heroGreeting}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 font-display text-3xl leading-[1.08] font-bold tracking-tight text-[#F5F7EF] sm:text-4xl lg:text-[clamp(2.5rem,4vw,3.5rem)]"
            >
              {profile.heroHeadline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 max-w-xl text-sm leading-relaxed text-[#A1AA9B] sm:text-base lg:text-[17px]"
            >
              {profile.heroDescription}
            </motion.p>

            {/* Rotating Role Indicator */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.22 }}
              className="mt-4 flex items-center gap-3 text-sm"
            >
              <span className="font-mono text-xs text-[#A1AA9B]">Peran & Fokus</span>
              <span aria-hidden="true" className="text-[#343D30]">/</span>
              <div className="relative h-6 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={profile.roles[roleIndex]}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="inline-block font-medium text-[#DCECB8]"
                  >
                    {profile.roles[roleIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Primary & Secondary Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={handleExploreClick}
                className="group inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#B5D45D] px-6 py-2.5 text-sm font-semibold whitespace-nowrap text-[#101510] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#DCECB8]"
              >
                <span>Jelajahi Proyek</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>

              {profile.cvUrl ? (
                <a
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[44px] items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold whitespace-nowrap text-[#F5F7EF] hover:text-[#B5D45D]"
                >
                  <Download className="h-4 w-4" />
                  <span>Unduh CV</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenCvModal}
                  className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[44px] items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold whitespace-nowrap text-[#F5F7EF] hover:text-[#B5D45D]"
                >
                  <Download className="h-4 w-4" />
                  <span>Unduh CV</span>
                </button>
              )}
            </motion.div>
          </div>

          {/* Right Smooth Interactive 3D Sculpture Column */}
          <div className="relative lg:col-span-6">
            <HeroSculpture3D />
          </div>
        </div>

        <div>
          {/* Full-Width 4-Column Discipline Strip Below Split */}
          <div className="grid grid-cols-2 gap-2.5 border-t border-[#343D30] pt-4 lg:grid-cols-4">
            {disciplines.map((label) => (
              <div
                key={label}
                className="flex items-center justify-between py-0.5 font-mono text-[11px] tracking-wider text-[#A1AA9B] sm:text-xs"
              >
                <span>{label}</span>
              </div>
            ))}
          </div>

          {/* Scroll Indicator */}
          <div className="mt-4 flex items-center justify-between">
            <a
              href="#tentang-saya"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('tentang-saya')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 font-mono text-xs text-[#A1AA9B] transition-colors hover:text-[#B5D45D]"
            >
              <ArrowDown className="h-3.5 w-3.5" />
              <span>Gulir untuk eksplorasi</span>
            </a>
            <span className="hidden font-mono text-xs text-[#A1AA9B] sm:inline">
              Bojonegoro, Indonesia
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
