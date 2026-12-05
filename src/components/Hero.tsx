import { useCallback, useEffect, useState, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Mail,
  Building2,
  Layers,
  ChevronsDown,
  RotateCw,
  User,
  Briefcase,
} from 'lucide-react';
import { GithubIcon as Github, LinkedinIcon as Linkedin } from './SocialIcons';
import HeroCanvas from './HeroCanvas';
import type { VaultStage } from './vault/VaultSequence';

export default function Hero() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [isMobile, setIsMobile] = useState(false);
  const [introDone, setIntroDone] = useState(prefersReducedMotion);
  const [envActive, setEnvActive] = useState(prefersReducedMotion);
  const [flipped, setFlipped] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 45 });
  // Cinematic vault: 'locked' (idle, waiting for a click on the padlock) ->
  // 'opening' (fracture + energy transition) -> 'revealed' (original ID card entrance).
  const [vaultStage, setVaultStage] = useState<VaultStage>(prefersReducedMotion ? 'revealed' : 'locked');
  const [vaultMounted, setVaultMounted] = useState(!prefersReducedMotion);
  const [isCoarse] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
  );
  const cardAnchorRef = useRef<HTMLDivElement>(null);
  const revealed = vaultStage === 'revealed';
  const unlockVault = useCallback(() => setVaultStage((s) => (s === 'locked' ? 'opening' : s)), []);
  const revealCard = useCallback(() => setVaultStage('revealed'), []);
  const finishVault = useCallback(() => setVaultMounted(false), []);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Original timing (card done at 2.05s, atmosphere at 3.6s after the card's 1.0s start)
  // is preserved, but now measured from the moment the vault reveals the card.
  useEffect(() => {
    if (prefersReducedMotion) {
      setVaultStage('revealed');
      setVaultMounted(false);
      setIntroDone(true);
      setEnvActive(true);
      return;
    }
    if (!revealed) return;
    const tCard = window.setTimeout(() => setIntroDone(true), 1050);
    const tEnv = window.setTimeout(() => setEnvActive(true), 2600);
    return () => {
      window.clearTimeout(tCard);
      window.clearTimeout(tEnv);
    };
  }, [prefersReducedMotion, revealed]);

  return (
    <section
      id="home"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePos({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
        });
      }}
      className="relative min-h-screen w-full overflow-hidden bg-[#07050D] pt-24 pb-16 px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(390px,0.9fr)] items-center gap-6"
    >
      {/* Purple & Hot-Pink Supercomputer Atmosphere */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{
            opacity: envActive ? 1 : 0.35,
            background: `radial-gradient(circle 520px at ${mousePos.x}% ${mousePos.y}%, rgba(123, 44, 255, 0.22), rgba(255, 22, 143, 0.08) 45%, transparent 75%)`,
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full blur-[150px] transition-opacity duration-1000"
          style={{
            opacity: envActive ? 0.9 : 0.25,
            background:
              'radial-gradient(circle, rgba(255,22,143,0.18) 0%, rgba(123,44,255,0.28) 45%, transparent 75%)',
          }}
        />
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{
            opacity: envActive ? 0.07 : 0.02,
            backgroundImage:
              'linear-gradient(to right, #7B2CFF 1px, transparent 1px), linear-gradient(to bottom, #FF168F 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />
      </div>

      {/* 3D Supercomputer Tunnel, Holographic Platform & 7 Floating Skill Laptops */}
      <div className="absolute inset-y-0 left-[-4%] z-10 w-[108%] lg:left-[-3%] lg:w-[66%]">
        <HeroCanvas
          isMobile={isMobile}
          reducedMotion={prefersReducedMotion}
          vault={
            prefersReducedMotion
              ? undefined
              : {
                  stage: vaultStage,
                  mounted: vaultMounted,
                  lite: isMobile || isCoarse,
                  anchorRef: cardAnchorRef,
                  onUnlock: unlockVault,
                  onReveal: revealCard,
                  onDone: finishVault,
                }
          }
        />
      </div>

      {/* Stage 2: Smaller Central 2D Glassmorphism Digital Identity Card (~18% smaller) with ~2 cm vertical gap above platform */}
      <div
        ref={cardAnchorRef}
        className={`relative z-20 w-full max-w-[400px] px-3 mx-auto my-10 lg:my-0 lg:col-start-1 lg:row-start-1 lg:justify-self-center lg:translate-x-[-5%] ${
          revealed ? '' : 'pointer-events-none'
        }`}
      >
        <motion.div
          inert={!revealed}
          initial={
            prefersReducedMotion
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 52, scale: 0.88 }
          }
          animate={
            revealed || prefersReducedMotion
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 52, scale: 0.88 }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.2 }
              : { delay: 0, duration: 0.95, ease: [0.22, 1, 0.36, 1] }
          }
          style={{ perspective: 1200 }}
        >
          <div
            onClick={() => {
              if (introDone) setFlipped((f) => !f);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (introDone && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
            aria-label="Digital Identity Card — click to flip"
            className={`relative w-full transition-transform duration-700 [transform-style:preserve-3d] ${
              introDone ? 'cursor-pointer' : 'cursor-default'
            }`}
            style={{
              transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            {/* FRONT FACE */}
            <div className="[backface-visibility:hidden] relative rounded-2xl p-3.5 sm:p-4 bg-[#0e081a]/82 backdrop-blur-xl border border-[#FF168F]/55 shadow-[0_0_38px_rgba(123,44,255,0.28),0_0_64px_rgba(255,22,143,0.16),inset_0_1px_0_rgba(181,138,255,0.12)]">
              {/* Top ID Header Bar */}
              <div className="flex items-center justify-between border-b border-[#7B2CFF]/35 pb-2 mb-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-mono tracking-[0.16em] text-[#F5F0FA]/90 uppercase">
                  <User className="w-3.5 h-3.5 text-[#FF168F]" />
                  <span>Digital Identity</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2.5 h-1 rounded-sm bg-[#FF168F]/85 -skew-x-12" />
                  <span className="w-2.5 h-1 rounded-sm bg-[#7B2CFF]/85 -skew-x-12" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF4EAE] ml-1 animate-pulse" />
                </div>
              </div>

              {/* Name + Blended Real Photograph Row */}
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="text-[1.8rem] sm:text-[2rem] font-extrabold tracking-tight leading-[1.02] uppercase">
                    <span className="block text-[#F5F0FA]">SHAGUN</span>
                    <span className="block text-[#FF168F] drop-shadow-[0_0_20px_rgba(255,22,143,0.45)]">
                      RAJ.
                    </span>
                  </h1>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#7B2CFF]/50 bg-[#160D29]/90">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF168F] shadow-[0_0_6px_#FF168F]" />
                    <span className="font-mono text-[10px] text-[#F5F0FA]/90">
                      CSE Student · Data Science
                    </span>
                  </div>
                </div>

                {/* Actual Uploaded Photograph Blended with Soft Purple-Pink Glow */}
                <div className="relative shrink-0">
                  <div className="pointer-events-none absolute -inset-1.5 rounded-full bg-gradient-to-br from-[#FF168F]/45 via-[#7B2CFF]/45 to-[#B58AFF]/35 blur-md" />
                  <div className="relative w-[5.75rem] h-[6.75rem] sm:w-[6.5rem] sm:h-[7.25rem] rounded-2xl p-[2px] bg-gradient-to-br from-[#FF168F] via-[#7B2CFF] to-[#B58AFF] shadow-[0_0_22px_rgba(123,44,255,0.4)]">
                    <img
                      src="/images/shagun-raj.jpg"
                      alt="Shagun Raj"
                      className="w-full h-full rounded-[14px] object-cover object-top"
                    />
                  </div>
                </div>
              </div>

              {/* Tagline */}
              <p className="mt-2.5 font-mono text-[11px] sm:text-xs text-[#F5F0FA]/95">
                &lt; Building with data. Creating with{' '}
                <span className="text-[#FF168F] font-semibold">technology.</span> /&gt;
              </p>

              {/* Description */}
              <p className="mt-1.5 text-[10.5px] sm:text-[11px] text-[#A69CAF] leading-relaxed">
                CSE student focused on AI/ML and building interactive web experiences.
              </p>

              {/* Education & Enactus Experience */}
              <div className="mt-2.5 pt-2 border-t border-[#24103D] space-y-1 text-[10px] text-[#F5F0FA]/85">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="w-3 h-3 text-[#FF168F]" />
                    VIT Chennai · B.Tech CSE
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-3 h-3 text-[#B58AFF]" />
                    Data Science · 2nd Year
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#24103D]/80 border border-[#7B2CFF]/45 text-[#B58AFF] font-mono text-[10px]">
                  <Briefcase className="w-3 h-3 text-[#FF168F]" />
                  <span>Web Development Member · Enactus</span>
                </div>
              </div>

              {/* CTA Buttons */}
              <div
                className="mt-2.5 flex flex-wrap items-center gap-2.5"
                onClick={(e) => e.stopPropagation()}
              >
                <a
                  href="#projects"
                  className="pink-glow-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white"
                >
                  <span>Explore Projects</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
                <a
                  href="https://github.com/Shagun1177"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pink-outline-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#F5F0FA]"
                >
                  <Github className="w-3 h-3" />
                  <span>View GitHub</span>
                </a>
              </div>

              {/* Footer Row: Social Icons + Flip Hint */}
              <div
                className="mt-2.5 pt-2 border-t border-[#24103D] flex items-center justify-between"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-2">
                  <a
                    href="https://github.com/Shagun1177"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub Profile"
                    className="w-7 h-7 rounded-lg border border-[#24103D] bg-[#160D29] flex items-center justify-center text-[#F5F0FA]/85 hover:text-[#FF168F] hover:border-[#FF168F]/60 transition-colors"
                  >
                    <Github className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="https://www.linkedin.com/in/shagun-raj-774329410/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn Profile"
                    className="w-7 h-7 rounded-lg border border-[#24103D] bg-[#160D29] flex items-center justify-center text-[#F5F0FA]/85 hover:text-[#FF168F] hover:border-[#FF168F]/60 transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="mailto:shagunrajsrivastava1208@gmail.com"
                    aria-label="Email Shagun Raj"
                    className="w-7 h-7 rounded-lg border border-[#24103D] bg-[#160D29] flex items-center justify-center text-[#F5F0FA]/85 hover:text-[#FF168F] hover:border-[#FF168F]/60 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                  </a>
                </div>

                {introDone && (
                  <button
                    type="button"
                    onClick={() => setFlipped(true)}
                    className="inline-flex items-center gap-1 font-mono text-[10px] text-[#B58AFF] hover:text-[#FF4EAE] transition-colors"
                  >
                    <RotateCw className="w-3 h-3" />
                    <span>Flip ID</span>
                  </button>
                )}
              </div>
            </div>

            {/* BACK FACE (Click-to-Flip) */}
            <div className="[backface-visibility:hidden] [transform:rotateY(180deg)] absolute inset-0 rounded-2xl p-4 bg-[#0e081a]/92 backdrop-blur-xl border border-[#7B2CFF]/70 shadow-[0_0_45px_rgba(123,44,255,0.3),0_0_80px_rgba(255,22,143,0.15)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[#7B2CFF]/30 pb-2 mb-3">
                  <span className="font-mono text-[11px] tracking-[0.16em] text-[#B58AFF] uppercase">
                    System Profile // Node SR-02
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFlipped(false);
                    }}
                    className="inline-flex items-center gap-1 font-mono text-[10px] text-[#FF4EAE] hover:text-white transition-colors"
                  >
                    <RotateCw className="w-3 h-3" />
                    <span>Front</span>
                  </button>
                </div>

                <h2 className="text-lg font-bold text-[#F5F0FA]">
                  Shagun <span className="text-[#FF168F]">Raj</span>
                </h2>
                <p className="text-[11px] font-mono text-[#A69CAF] mt-1">
                  B.Tech CSE (Data Science) · VIT Chennai · 2nd Year
                </p>
                <p className="text-[11px] font-mono text-[#B58AFF] mt-1">
                  Web Development Member · Enactus
                </p>

                <div className="mt-3 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#B58AFF]">
                    Core Focus Areas
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Artificial Intelligence',
                      'Machine Learning',
                      'Data Science',
                      'Web Development',
                      'Interactive Digital Experiences',
                    ].map((area) => (
                      <span
                        key={area}
                        className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#160D29] border border-[#FF168F]/35 text-[#F5F0FA]/90"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#24103D] flex items-center justify-between text-[10px] font-mono text-[#A69CAF]">
                <span>shagunrajsrivastava1208@gmail.com</span>
                <span className="text-[#FF168F]">Click to flip back</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Keyboard- and touch-friendly twin of the padlock hit area. */}
        {vaultMounted && vaultStage === 'locked' && (
          <button
            type="button"
            onClick={unlockVault}
            aria-label="Unlock the vault to reveal the digital identity card"
            className="pointer-events-auto absolute left-1/2 top-full z-30 mt-3 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#FF168F]/55 bg-[#0E081A]/90 px-3.5 py-1.5 font-mono text-[10px] text-[#F5F0FA]/90 shadow-[0_0_16px_rgba(255,22,143,0.22)] transition-colors hover:border-[#FF168F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4EAE]"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF168F] shadow-[0_0_6px_#FF168F]" />
            <span>{isCoarse ? 'Tap the lock to open' : 'Click the lock to open'}</span>
          </button>
        )}
      </div>

      {/* Small luminous skill marks sit on the front lip of the holographic platform. */}
      <div className={`pointer-events-none absolute bottom-[12%] left-1/2 z-20 hidden -translate-x-[118%] items-center gap-2 transition-opacity duration-700 sm:flex lg:left-[31%] lg:translate-x-[-50%] ${revealed ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true">
        {[
          ['Py', 'text-[#FFD43B]'],
          ['SQL', 'text-[#FF4EAE]'],
          ['ML', 'text-[#D88BFF]'],
          ['JS', 'text-[#F7DF1E]'],
          ['GH', 'text-[#F5F0FA]'],
        ].map(([label, color]) => (
          <span key={label} className={`flex h-9 min-w-9 items-center justify-center rounded-full border border-[#FF168F]/55 bg-[#0E081A]/90 px-2 font-mono text-[10px] font-bold ${color} shadow-[0_0_16px_rgba(255,22,143,0.22)]`}>
            {label}
          </span>
        ))}
      </div>

      {/* Right-side About Me panel. The original ID card and 3D scene remain on the left. */}
      <motion.aside
        initial={prefersReducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: 34 }}
        animate={{ opacity: 1, x: 0 }}
        transition={prefersReducedMotion ? { duration: 0.2 } : { delay: 1.35, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 w-full max-w-2xl mx-auto lg:col-start-2 lg:row-start-1 lg:justify-self-end lg:pr-4 py-8 lg:py-0"
      >
        <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.22em] text-[#FF4EAE] mb-4">
          CSE · DATA SCIENCE · DIGITAL CREATION <span className="inline-block w-12 h-px bg-gradient-to-r from-[#FF168F] to-transparent align-middle ml-3" />
        </p>
        <h2 className="text-3xl sm:text-4xl xl:text-5xl font-extrabold leading-tight text-[#F5F0FA]">
          Hello, I&apos;m <span className="text-[#FF168F] drop-shadow-[0_0_22px_rgba(255,22,143,0.3)]">Shagun Raj</span>
        </h2>
        <p className="mt-6 text-sm sm:text-base xl:text-lg leading-relaxed text-[#C9C0D5]">
          I build digital experiences where technology meets thoughtful design.
        </p>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A69CAF]">
          I&apos;m pursuing B.Tech in Computer Science (Data Science) at VIT Chennai, exploring AI and Machine Learning while creating interactive web experiences. I bring analytical thinking and a strong eye for detail to the things I build.
        </p>
        <div className="mt-6 grid grid-cols-3 overflow-hidden rounded-2xl border border-[#FF168F]/35 bg-[#160D29]/55 shadow-[0_0_24px_rgba(123,44,255,0.10)]">
          {[
            ['B.Tech CSE', 'Data Science'],
            ['VIT Chennai', '2nd Year'],
            ['Currently', 'Enactus Member'],
          ].map(([top, bottom], index) => (
            <div key={top} className={`px-3 py-3 text-center ${index ? 'border-l border-[#7B2CFF]/35' : ''}`}>
              <p className="text-xs sm:text-sm font-semibold text-[#F5F0FA]">{top}</p>
              <p className="mt-1 text-[10px] sm:text-xs text-[#BFB2D0]">{bottom}</p>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <p className="font-mono text-xs sm:text-sm text-[#F0C7E7] mb-3">
            What I&apos;m Interested In <span className="inline-block w-10 h-px bg-gradient-to-r from-[#FF168F] to-transparent align-middle ml-2" />
          </p>
          <div className="flex flex-wrap gap-2">
            {['Artificial Intelligence & ML', 'UI Design', 'Web Development'].map((item) => (
              <span key={item} className="rounded-full border border-[#FF168F]/40 bg-[#160D29]/65 px-3 py-2 text-xs sm:text-sm text-[#F5F0FA] shadow-[0_0_14px_rgba(255,22,143,0.07)]">
                {item}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-7">
          <a href="#about" className="pink-outline-btn inline-flex items-center gap-3 rounded-full px-6 py-3 text-sm font-semibold text-[#F5F0FA]">
            Know More About Me <ArrowRight className="w-4 h-4 text-[#FF4EAE]" />
          </a>
        </div>
      </motion.aside>

      {/* Scroll Indicator */}
      <a
        href="#about"
        aria-label="Scroll to About section"
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 text-[#FF168F]/80 hover:text-[#FF168F] transition-colors"
      >
        <div className="w-5 h-8 rounded-full border border-[#FF168F]/60 flex justify-center pt-1.5 shadow-[0_0_12px_rgba(255,22,143,0.25)]">
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="w-1 h-2 rounded-full bg-[#FF168F]"
          />
        </div>
        <ChevronsDown className="w-4 h-4 animate-bounce" />
      </a>
    </section>
  );
}
