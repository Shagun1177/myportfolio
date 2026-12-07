import { motion } from 'framer-motion';
import {
  Bot,
  Sparkles,
  WandSparkles,
  Code2,
  Box,
  Workflow,
} from 'lucide-react';

const toolGroups = [
  {
    title: 'AI Assistants & Builders',
    icon: Bot,
    tools: ['ChatGPT', 'Gemini', 'Claude', 'Perplexity', 'Lovable', 'Cursor', 'Antigravity'],
  },
  {
    title: 'Design & Development Tools',
    icon: Code2,
    tools: ['Vite', 'Spline 3D', 'MotionSites'],
  },
];
const workflowHighlights = [
  { label: 'AI Exploration', icon: Sparkles },
  { label: 'Creative Building', icon: WandSparkles },
  { label: '3D Design', icon: Box },
  { label: 'Smart Workflows', icon: Workflow },
];

export default function Tools() {
  return (
    <section id="tools" className="relative py-20 bg-[#080808]">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF168F]">
            04 // AI-assisted workflow
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
            AI &amp; Creative <span className="text-[#FF168F]">Tools.</span>
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A99EAD]">
            Tools I’m familiar with for exploring ideas, building interfaces and creating digital experiences.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
  {workflowHighlights.map((item) => {
    const Icon = item.icon;

    return (
      <div
        key={item.label}
        className="flex items-center gap-2 rounded-full border border-[#FF168F]/25 bg-[#FF168F]/5 px-4 py-2 text-sm text-[#D8C9DC]"
      >
        <Icon className="h-4 w-4 text-[#FF168F]" />
        {item.label}
      </div>
    );
  })}
</div>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {toolGroups.map((group, idx) => {
            const Icon = group.icon;
            return (
              <motion.div
                key={group.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="glass-card rounded-2xl p-6 sm:p-7 hover:border-[#FF168F]/45 transition-colors"
              >
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF168F]/35 bg-[#FF168F]/15 text-[#FF168F]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-[#F5F5F5]">{group.title}</h3>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {group.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-xl border border-[#292029] bg-[#111111] px-3.5 py-2 text-sm font-mono text-[#F5F5F5]/90 transition-colors hover:border-[#FF168F]/60 hover:text-[#FF4EAE]"
                    >
                      {tool}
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
