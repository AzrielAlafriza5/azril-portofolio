import { ArrowUpRight, Github, Instagram, Linkedin, Mail, MessageCircle, Music2, Settings2 } from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolioMedia } from '../context/PortfolioMediaContext';
import { contactConfig } from '../data/contact';
import { ContactChannel } from '../types/portfolio';

interface ContactProps {
  canEdit?: boolean;
  onOpenEditor?: (tab?: 'contact') => void;
}

function getChannelIcon(id: ContactChannel['id']) {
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

export function Contact({ canEdit = false, onOpenEditor }: ContactProps) {
  const { contactChannels } = usePortfolioMedia();

  const preferredChannel =
    contactChannels.find((c) => c.id === contactConfig.primaryTarget && c.url) ||
    contactChannels.find((c) => c.id === 'email' && c.url) ||
    contactChannels.find((c) => Boolean(c.url));

  return (
    <section id="kontak" className="relative scroll-mt-16 border-t border-[#343D30] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Callout */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs font-medium tracking-widest text-[#B5D45D]">
              Kontak
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F7EF] sm:text-4xl">
              {contactConfig.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A1AA9B]">
              {contactConfig.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {preferredChannel && (
                <a
                  href={preferredChannel.url}
                  target={preferredChannel.id === 'email' ? undefined : '_blank'}
                  rel={preferredChannel.id === 'email' ? undefined : 'noopener noreferrer'}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#B5D45D] px-6 py-3 text-sm font-semibold whitespace-nowrap text-[#101510] transition-colors hover:bg-[#DCECB8]"
                >
                  <span>{contactConfig.primaryActionLabel}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}

              {canEdit && onOpenEditor && (
                <button
                  type="button"
                  onClick={() => onOpenEditor('contact')}
                  className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-3 text-xs font-medium whitespace-nowrap text-[#DCECB8] hover:text-[#B5D45D]"
                >
                  <Settings2 className="h-4 w-4" />
                  <span>Edit Tautan Kontak</span>
                </button>
              )}
            </div>
          </motion.div>

          {/* Right Channels Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {contactChannels.map((channel, idx) => {
              const Icon = getChannelIcon(channel.id);
              const isConfigured = Boolean(channel.url);

              if (isConfigured) {
                return (
                  <motion.a
                    key={channel.id}
                    href={channel.url}
                    target={channel.id === 'email' ? undefined : '_blank'}
                    rel={channel.id === 'email' ? undefined : 'noopener noreferrer'}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.4, delay: idx * 0.04 }}
                    className="liquid-glass liquid-glass-interactive group flex items-center justify-between gap-4 rounded-2xl p-5"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="liquid-glass-subtle flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#B5D45D]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-[#A1AA9B]">{channel.label}</p>
                        <p className="truncate text-sm font-semibold text-[#F5F7EF]">
                          {channel.value || channel.url}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A1AA9B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#B5D45D]" />
                  </motion.a>
                );
              }

              if (canEdit && onOpenEditor) {
                return (
                  <motion.button
                    key={channel.id}
                    type="button"
                    onClick={() => onOpenEditor('contact')}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.4, delay: idx * 0.04 }}
                    className="liquid-glass liquid-glass-interactive group flex items-center justify-between gap-4 rounded-2xl p-5 text-left"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="liquid-glass-subtle flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#A1AA9B] group-hover:text-[#B5D45D]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-[#A1AA9B]">{channel.label}</p>
                        <p className="truncate text-xs text-[#A1AA9B]">
                          Belum ditautkan · Klik untuk atur
                        </p>
                      </div>
                    </div>
                    <Settings2 className="h-4 w-4 shrink-0 text-[#A1AA9B] group-hover:text-[#B5D45D]" />
                  </motion.button>
                );
              }

              return (
                <motion.div
                  key={channel.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, delay: idx * 0.04 }}
                  className="liquid-glass-subtle flex items-center justify-between gap-4 rounded-2xl p-5 text-left"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="liquid-glass-subtle flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#A1AA9B]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-[#A1AA9B]">{channel.label}</p>
                      <p className="truncate text-xs text-[#A1AA9B]/80">
                        {channel.value || 'Belum ditautkan'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
