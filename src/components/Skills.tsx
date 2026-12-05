import { motion } from 'framer-motion';
import { Code2, BrainCircuit, Globe, Server, GitBranch } from 'lucide-react';

const skillCategories = [
  {
    title: 'Programming',
    icon: Code2,
    items: ['Python', 'C', 'C++', 'Java', 'SQL'],
  },
  {
    title: 'Machine Learning',
    icon: BrainCircuit,
    items: ['Supervised Machine Learning'],
  },
  {
    title: 'Frontend Development',
    icon: Globe,
    items: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React'],
  },
  {
    title: 'Backend Development',
    icon: Server,
    items: ['FastAPI'],
  },
  {
    title: 'Version Control',
    icon: GitBranch,
    items: ['Git', 'GitHub'],
  },
];

export default function Skills() {
  return (
    <section id="skills" className="relative py-24 md:py-28 bg-[#080808]">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF168F]">
            03 // Capabilities
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
            Technical <span className="text-[#FF168F]">Skills.</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {skillCategories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                className="glass-card rounded-2xl p-6 sm:p-7 hover:border-[#FF168F]/50 transition-colors"
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-[#FF168F]/15 border border-[#FF168F]/35 flex items-center justify-center text-[#FF168F]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-[#F5F5F5]">
                    {cat.title}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {cat.items.map((item) => (
                    <span
                      key={item}
                      className="px-3.5 py-2 rounded-xl text-sm font-mono bg-[#111111] border border-[#292029] text-[#F5F5F5]/90 hover:border-[#FF168F]/60 hover:text-[#FF4EAE] transition-colors"
                    >
                      {item}
                    </span>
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
