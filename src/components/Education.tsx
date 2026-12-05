import { motion } from 'framer-motion';
import { GraduationCap, Building2, BookOpen } from 'lucide-react';

export default function Education() {
  return (
    <section id="education" className="relative py-24 md:py-28 bg-[#080808]">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF168F]">
            05 // Academic Background
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
            <span className="text-[#FF168F]">Education.</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          className="glass-card-pink rounded-2xl p-7 sm:p-10 relative overflow-hidden"
        >
          <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#FF168F]/15 blur-[100px]" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF168F]/15 border border-[#FF168F]/40 text-[#FF4EAE] font-mono text-xs">
                <GraduationCap className="w-4 h-4" />
                <span>Current Academic Year: 2nd Year</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5]">
                VIT Chennai
              </h3>
              <p className="text-base sm:text-lg text-[#F5F5F5]/90 font-medium">
                B.Tech — Computer Science and Engineering
              </p>
              <div className="flex flex-wrap items-center gap-6 pt-1 text-sm text-[#858085]">
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#FF168F]" />
                  Specialization: Data Science
                </span>
                <span className="inline-flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#FF168F]" />
                  Vellore Institute of Technology, Chennai
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
