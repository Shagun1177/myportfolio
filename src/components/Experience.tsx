import { motion } from 'framer-motion';
import { Briefcase, Sparkles } from 'lucide-react';

export default function Experience() {
  return (
    <section id="experience" className="relative py-24 md:py-28 bg-[#07050D]">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#B58AFF]">
            06 // Experience
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#F5F0FA]">
            Current <span className="text-[#FF168F]">Experience.</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          className="glass-card-pink rounded-2xl p-7 sm:p-10 relative overflow-hidden"
        >
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#7B2CFF]/20 blur-[100px]" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#7B2CFF]/20 border border-[#7B2CFF]/45 text-[#B58AFF] font-mono text-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#FF168F]" />
                <span>Currently Working</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FF168F]/15 border border-[#FF168F]/40 flex items-center justify-center text-[#FF168F]">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#F5F0FA]">
                    Enactus
                  </h3>
                  <p className="text-sm sm:text-base font-medium text-[#FF4EAE]">
                    Web Development Member
                  </p>
                </div>
              </div>

              <p className="text-sm sm:text-base text-[#A69CAF] leading-relaxed pt-2">
                Currently working as a Web Development Member at Enactus,
                contributing to web development initiatives and collaborating with
                the team on digital solutions.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
