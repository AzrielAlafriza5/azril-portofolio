import { ArrowUp, Github, Instagram, Linkedin, Mail, MessageCircle, Music2 } from 'lucide-react';
import { usePortfolioMedia } from '../context/PortfolioMediaContext';
import { ContactChannel } from '../types/portfolio';

function getIcon(id: ContactChannel['id']) {
  switch (id) {
    case 'email':
      return Mail;
    case 'whatsapp':
      return MessageCircle;
    case 'linkedin':
      return Linkedin;
    case 'github':
      return Github;
    case 'instagram':
      return Instagram;
    case 'tiktok':
      return Music2;
  }
}

export function Footer() {
  const { contactChannels } = usePortfolioMedia();
  const activeChannels = contactChannels.filter((c) => Boolean(c.url));

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#343D30] bg-[#101510] py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-6 md:flex-row md:items-center lg:px-10">
        <div>
          <a
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              scrollToTop();
            }}
            className="font-display text-2xl font-bold tracking-tight text-[#F5F7EF]"
          >
            AZRIL<span className="text-[#B5D45D]">.</span>
          </a>
          <p className="mt-2 text-sm text-[#A1AA9B]">
            Exploring Technology. Creating Experiences.
          </p>
          <p className="mt-3 text-xs text-[#A1AA9B]/80">
            © 2026 Azril Al Afriza. All Rights Reserved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeChannels.map((channel) => {
            const Icon = getIcon(channel.id);
            return (
              <a
                key={channel.id}
                href={channel.url}
                target={channel.id === 'email' ? undefined : '_blank'}
                rel={channel.id === 'email' ? undefined : 'noopener noreferrer'}
                aria-label={channel.label}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#343D30] bg-[#171A17] text-[#A1AA9B] transition-colors hover:border-[#B5D45D] hover:text-[#B5D45D]"
              >
                <Icon className="h-4 w-4" />
              </a>
            );
          })}

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#343D30] bg-[#171A17] px-4 py-2 text-xs font-medium whitespace-nowrap text-[#F5F7EF] transition-colors hover:border-[#B5D45D] hover:text-[#B5D45D]"
          >
            <span>Kembali ke Atas</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
