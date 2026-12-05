import { useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { experiencesData } from '../data/experiences';

export function Experience() {
  const [filter, setFilter] = useState<'all' | 'organization' | 'professional'>('all');
  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 75%'],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const orgItems = experiencesData.filter((item) => item.group === 'organization');
  const proItems = experiencesData.filter((item) => item.group === 'professional');

  const visibleItems =
    filter === 'all'
      ? experiencesData
      : filter === 'organization'
        ? orgItems
        : proItems;

  return (
    <section id="pengalaman" className="relative border-t border-[#343D30] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-medium tracking-widest text-[#B5D45D]">
              Pengalaman
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F7EF] sm:text-4xl">
              Perjalanan Organisasi & Profesional.
            </h2>
          </div>

          {/* Interactive Filter Segmented Buttons */}
          <div
            role="tablist"
            aria-label="Filter kategori pengalaman"
            className="inline-flex w-fit items-center gap-1 rounded-xl border border-[#343D30] bg-[#171A17] p-1"
          >
            {[
              { id: 'all', label: 'Semua' },
              { id: 'organization', label: 'Organisasi' },
              { id: 'professional', label: 'Profesional & Kreatif' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id as typeof filter)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-200 ${
                  filter === tab.id
                    ? 'bg-[#B5D45D] text-[#101510]'
                    : 'text-[#A1AA9B] hover:text-[#F5F7EF]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Timeline Container */}
        <div ref={timelineRef} className="relative mt-14 pl-8 sm:pl-12">
          {/* Static Background Track */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-[2px] bg-[#343D30] sm:left-4"
          />
          {/* Scroll-Driven Animated Lime Spine */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY }}
            className="absolute top-2 bottom-2 left-2.5 w-[2px] origin-top bg-[#B5D45D] sm:left-4"
          />

          <div className="space-y-8">
            {visibleItems.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.2) }}
                className="group relative rounded-2xl border border-[#343D30] bg-[#171A17] p-6 transition-colors duration-200 hover:border-[#B5D45D]/60 sm:p-7"
              >
                {/* Timeline Node Marker */}
                <span
                  aria-hidden="true"
                  className="absolute top-7 -left-[27px] h-3 w-3 rounded-full border-2 border-[#B5D45D] bg-[#101510] transition-transform duration-200 group-hover:scale-125 sm:-left-[37px]"
                />

                <div className="flex flex-wrap items-center gap-2 text-xs text-[#A1AA9B]">
                  <span className="font-mono text-[#B5D45D]">
                    {item.group === 'organization' ? 'Organisasi' : 'Profesional & Kreatif'}
                  </span>
                  {item.period && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-[#DCECB8]">{item.period}</span>
                    </>
                  )}
                </div>

                <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F7EF]">
                  {item.role}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#DCECB8]">{item.organization}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#A1AA9B]">{item.description}</p>

                {item.highlights && item.highlights.length > 0 && (
                  <ul className="mt-4 space-y-2 border-t border-[#343D30]/80 pt-4 text-sm text-[#A1AA9B]">
                    {item.highlights.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B5D45D]"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
