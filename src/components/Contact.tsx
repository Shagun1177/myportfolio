import { motion } from 'framer-motion';
import { Mail, ArrowRight } from 'lucide-react';
import { GithubIcon as Github, LinkedinIcon as Linkedin } from './SocialIcons';

export default function Contact() {
  return (
    <section
      id="contact"
      className="relative py-24 md:py-32 bg-[#080808] overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[560px] h-[280px] rounded-full bg-[#FF168F]/14 blur-[130px]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 md:px-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF168F]">
            06 // Get In Touch
          </span>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-[#F5F5F5] tracking-tight">
            Let&apos;s build <span className="text-[#FF168F]">something.</span>
          </h2>
          <p className="text-base sm:text-lg text-[#858085] max-w-xl mx-auto">
            Have an idea, project or opportunity? I&apos;d love to connect.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <a
              href="mailto:shagunrajsrivastava1208@gmail.com"
              className="pink-glow-btn inline-flex items-center gap-2.5 px-7 py-4 rounded-full text-sm sm:text-base font-semibold text-white"
            >
              <Mail className="w-4 h-4" />
              <span>shagunrajsrivastava1208@gmail.com</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="pt-6 flex items-center justify-center gap-4">
            <a
              href="https://github.com/Shagun1177"
              target="_blank"
              rel="noopener noreferrer"
              className="pink-outline-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium text-[#F5F5F5]"
            >
              <Github className="w-4 h-4 text-[#FF168F]" />
              <span>GitHub</span>
            </a>
            <a
              href="https://www.linkedin.com/in/shagun-raj-774329410/"
              target="_blank"
              rel="noopener noreferrer"
              className="pink-outline-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium text-[#F5F5F5]"
            >
              <Linkedin className="w-4 h-4 text-[#FF168F]" />
              <span>LinkedIn</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
