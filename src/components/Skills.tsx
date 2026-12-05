import { Code2, Cpu, Palette, Wrench } from 'lucide-react';
import { motion } from 'motion/react';
import { skillsData } from '../data/skills';

function getCategoryIcon(id: string) {
  switch (id) {
    case 'development':
      return Code2;
    case 'ai-iot':
      return Cpu;
    case 'design-creative':
      return Palette;
    default:
      return Wrench;
  }
}

export function Skills() {
  return (
    <section id="keahlian" className="relative border-t border-[#343D30] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div>
          <p className="font-mono text-xs font-medium tracking-widest text-[#B5D45D]">
            Keahlian & Teknologi
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F7EF] sm:text-4xl">
            Kapabilitas Lintas Disiplin.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A1AA9B] sm:text-base">
            Kombinasi pengembangan perangkat lunak, integrasi AI dan perangkat IoT, serta
            eksplorasi desain dan produksi konten kreatif.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {skillsData.map((group, idx) => {
            const Icon = getCategoryIcon(group.id);
            return (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="group rounded-2xl border border-[#343D30] bg-[#171A17] p-6 transition-colors duration-200 hover:border-[#B5D45D]/70 sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#F5F7EF]">
                      {group.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#A1AA9B]">{group.subtitle}</p>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#343D30] bg-[#101510] text-[#B5D45D] transition-transform duration-300 group-hover:-translate-y-1">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-2.5 border-t border-[#343D30]/80 pt-5 sm:grid-cols-2">
                  {group.items.map((skill) => (
                    <div
                      key={skill}
                      className="flex items-center gap-2.5 rounded-lg border border-[#343D30]/70 bg-[#101510] px-3.5 py-2.5 text-sm font-medium text-[#F5F7EF] transition-colors duration-150 hover:border-[#B5D45D]/60 hover:text-[#B5D45D]"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B5D45D]"
                      />
                      <span className="truncate">{skill}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
