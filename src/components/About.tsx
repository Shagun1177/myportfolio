import { motion } from 'framer-motion';
import { Terminal, Cpu, Database, Sparkles } from 'lucide-react';

const chips = [
  'B.Tech CSE',
  'Data Science',
  'VIT Chennai',
  '2nd Year',
  'AI/ML Enthusiast',
  'Web Development',
];

export default function About() {
  return (
    <section
      id="about"
      className="relative py-24 md:py-32 bg-[#080808] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF168F]">
            01 // About Me
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
            Equal parts logic and{' '}
            <span className="text-[#FF168F]">aesthetics.</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Bio & Credential Chips */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-base sm:text-lg text-[#F5F5F5]/90 leading-relaxed">
              I&apos;m drawn to the space where a clever solution meets a thoughtful experience. I like getting to the heart of a problem, exploring different ways to solve it, and shaping the result into something people genuinely enjoy using.
            </p>
            <p className="text-base text-[#A69CAF] leading-relaxed">
              That curiosity takes me from experimenting with AI and Machine Learning to refining tiny UI details and building web projects. I care about how things work, how they feel, and whether they make someone&apos;s experience a little better. Good design catches the eye; good thinking makes it worth staying.
            </p>
            <p className="text-sm sm:text-base font-medium text-[#F5F5F5] leading-relaxed">
              <span className="text-[#FF4EAE]">I take the work seriously</span> — the bugs, not personally. (Most days.)
            </p>

            {/* Credential Chips */}
            <div className="flex flex-wrap gap-2.5 pt-2">
              {chips.map((chip) => (
                <span
                  key={chip}
                  className="px-3.5 py-1.5 rounded-full text-xs font-mono border border-[#292029] bg-[#111111] text-[#F5F5F5]/90 hover:border-[#FF168F]/60 hover:text-[#FF4EAE] transition-colors"
                >
                  {chip}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Futuristic Dark Workstation Visual */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="relative glass-card-pink rounded-2xl p-6 sm:p-8 overflow-hidden">
              {/* Pink Ambient Glow */}
              <div className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#FF168F]/20 blur-[90px]" />

              {/* Multi-Monitor Dark Desk Setup */}
              <div className="relative z-10 space-y-4">
                <div className="grid grid-cols-12 gap-3">
                  {/* Main Center Monitor */}
                  <div className="col-span-8 rounded-xl border border-[#FF168F]/40 bg-[#0b090d] p-4 shadow-[0_0_25px_rgba(255,22,143,0.12)]">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#FF168F]" />
                        <span className="w-2 h-2 rounded-full bg-[#292029]" />
                        <span className="w-2 h-2 rounded-full bg-[#292029]" />
                      </div>
                      <span className="font-mono text-[10px] text-[#858085]">
                        workspace.py
                      </span>
                    </div>
                    <div className="space-y-1.5 font-mono text-xs">
                      <p>
                        <span className="text-[#FF168F]">def</span>{' '}
                        <span className="text-[#F5F5F5]">explore_data</span>():
                      </p>
                      <p className="pl-4 text-[#858085]">
                        focus = <span className="text-[#FF4EAE]">&quot;AI &amp; ML&quot;</span>
                      </p>
                      <p className="pl-4 text-[#858085]">
                        stack = <span className="text-[#F5F5F5]">[&quot;Python&quot;, &quot;Web&quot;]</span>
                      </p>
                      <p className="pl-4">
                        <span className="text-[#FF168F]">return</span>{' '}
                        <span className="text-[#F5F5F5]">build(focus, stack)</span>
                      </p>
                    </div>
                  </div>

                  {/* Side Vertical Monitor */}
                  <div className="col-span-4 rounded-xl border border-[#292029] bg-[#0d0b0e] p-3 flex flex-col justify-between">
                    <div className="flex items-center gap-1.5 text-[#FF168F]">
                      <Terminal className="w-3.5 h-3.5" />
                      <span className="font-mono text-[10px]">SYS</span>
                    </div>
                    <div className="space-y-2 my-2">
                      <div className="h-1.5 w-full rounded bg-[#191919] overflow-hidden">
                        <div className="h-full w-4/5 bg-[#FF168F]" />
                      </div>
                      <div className="h-1.5 w-full rounded bg-[#191919] overflow-hidden">
                        <div className="h-full w-3/5 bg-[#FF4EAE]" />
                      </div>
                      <div className="h-1.5 w-full rounded bg-[#191919] overflow-hidden">
                        <div className="h-full w-2/3 bg-[#E60073]" />
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-[#858085]">
                      ACTIVE
                    </span>
                  </div>
                </div>

                {/* Desk Surface & Floating Technical Elements */}
                <div className="h-2 rounded-full bg-gradient-to-r from-[#292029] via-[#FF168F]/50 to-[#292029]" />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#858085]">
                    <Cpu className="w-4 h-4 text-[#FF168F]" />
                    <span>Data Science</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono text-[#858085]">
                    <Database className="w-4 h-4 text-[#FF168F]" />
                    <span>Machine Learning</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono text-[#858085]">
                    <Sparkles className="w-4 h-4 text-[#FF168F]" />
                    <span>Interactive Web</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
