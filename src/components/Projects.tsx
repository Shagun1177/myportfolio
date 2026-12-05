import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity, Disc3, Layers, Play, Pause, X
} from 'lucide-react';

type Project = {
  id: string;
  title: string;
  subtitle: string;
  problem: string;
  solution: string;
  tech: string[];
  image: string;
  imageAlt: string;
  accent: string;
  category: string;
};

const PROJECTS: Project[] = [
  {
    id: 'neotransit',
    title: 'NeoTransit',
    subtitle: 'Edge-IoT neonatal transport monitoring system',
    problem: 'Vibration and sudden movement during neonatal transport can affect the conditions inside an incubator, but these changes can be difficult to monitor throughout a journey.',
    solution: 'NeoTransit collects and compares vehicle-side and incubator-side sensor data, then presents journey readings and a Transport Quality Score (TQS) as an engineering indicator.',
    tech: ['Python', 'FastAPI', 'React', 'SQLAlchemy', 'IoT'],
    image: '/images/neotransit-hardware-dashboard.jpg',
    imageAlt: 'Shagun’s NeoTransit hardware prototype in front of its live monitoring dashboard',
    accent: '#FF4EAE',
    category: 'IoT · Full Stack',
  },
  {
    id: 'skillmatch',
    title: 'Skill Match',
    subtitle: 'ML-based skill and opportunity matching project',
    problem: 'It can be difficult to identify which skills need improvement and find learning paths or opportunities that match an individual skill set.',
    solution: 'Skill Match explores skill data from a Kaggle dataset to organise skills and support matching them with relevant learning paths and opportunities.',
    tech: ['Python', 'Machine Learning', 'Kaggle'],
    image: '/images/skillmatch-roadmaps.png',
    imageAlt: 'Skill Match learning roadmaps dashboard showing Python, machine learning and web development paths',
    accent: '#B58AFF',
    category: 'Machine Learning',
  },
  {
    id: 'horizon',
    title: 'Horizon',
    subtitle: 'Interactive 3D Earth simulator',
    problem: 'Traditional static views offer limited ways to explore the Earth as an interactive 3D environment.',
    solution: 'Horizon presents a textured, interactive 3D Earth with atmospheric lighting and camera movement, allowing visitors to explore the globe in the browser.',
    tech: ['React', 'Three.js', 'JavaScript', 'WebGL'],
    image: '/images/horizon-homepage.png',
    imageAlt: 'Horizon interactive Earth simulator homepage',
    accent: '#7B8CFF',
    category: 'Frontend',
  },
];

const Waveform = () => (
  <div className="flex h-12 items-center justify-center gap-[3px]" aria-hidden="true">
    {Array.from({ length: 40 }).map((_, i) => (
      <motion.span
        key={i}
        className="w-[3px] rounded-full bg-gradient-to-t from-[#7B2CFF] to-[#FF4EAE]"
        animate={{ height: [7 + ((i * 7) % 13), 13 + ((i * 11) % 27), 8 + ((i * 5) % 17)] }}
        transition={{ duration: 1.1 + (i % 5) * 0.16, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut', delay: i * 0.018 }}
      />
    ))}
  </div>
);

export default function Projects() {
  const [activeId, setActiveId] = useState('neotransit');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = PROJECTS.find((project) => project.id === activeId) ?? PROJECTS[0];

  const closeProjectDetails = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    openTimer.current = null;
    setIsPreparing(false);
    setDetailsOpen(false);
  };

  const chooseProject = (project: Project) => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    setActiveId(project.id);
    setDetailsOpen(false);
    setIsPreparing(true);
    openTimer.current = window.setTimeout(() => {
      setIsPreparing(false);
      setDetailsOpen(true);
      openTimer.current = null;
    }, 1000);
  };

  useEffect(() => {
    if (!detailsOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeProjectDetails();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [detailsOpen]);

  useEffect(() => () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
  }, []);

  return (
    <section id="projects" className="relative isolate scroll-mt-24 overflow-hidden bg-[#08050F] py-24 md:py-28">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-32 top-28 h-[480px] w-[480px] rounded-full bg-[#7B2CFF]/10 blur-[150px]" />
        <div className="absolute right-[-8%] top-[18%] h-[520px] w-[520px] rounded-full bg-[#FF168F]/10 blur-[170px]" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#17091F]/70 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#FF4EAE]/50 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10 xl:px-14">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-70px' }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.28em] text-[#FF4EAE]">My work · 03 tracks</p>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-4xl font-extrabold tracking-tight text-[#F8F2FC] sm:text-5xl">
                Projects<span className="ml-3 inline-block text-[#FF4EAE]">〽</span>
              </h2>
              <p className="mt-3 text-sm text-[#B7AABD] sm:text-base">A collection of things I’ve built.</p>
            </div>
            <div className="hidden items-center gap-2 rounded-full border border-[#A855F7]/30 bg-[#160D29]/65 px-4 py-2 text-xs text-[#D8C9E8] md:flex">
              <Activity className="h-4 w-4 text-[#FF4EAE]" /> Selected work · Shagun Raj
            </div>
          </div>
        </motion.div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(320px,0.82fr)_minmax(0,1.35fr)] xl:gap-12">
          {/* Featured project player */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-[470px] lg:mx-0"
          >
            <div className="absolute right-[-9%] top-[7%] hidden aspect-square w-[76%] rounded-full border border-[#A855F7]/40 bg-[repeating-radial-gradient(circle_at_center,rgba(181,138,255,0.08)_0px,rgba(181,138,255,0.08)_2px,rgba(9,5,15,0.96)_3px,rgba(9,5,15,0.96)_8px)] shadow-[0_0_55px_rgba(255,22,143,0.16)] sm:block">
              <div className="absolute inset-[34%] rounded-full border border-[#FF4EAE]/55 bg-[#170B20] shadow-[0_0_28px_rgba(255,22,143,0.35)]" />
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.35 }}
                className="relative z-10 overflow-hidden rounded-[26px] border border-[#FF4EAE]/65 bg-[#100A19] p-2 shadow-[0_0_34px_rgba(255,22,143,0.20),0_25px_70px_rgba(0,0,0,0.55)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-[19px] bg-[#090711]">
                  <img src={active.image} alt={active.imageAlt} className="h-full w-full object-contain" draggable={false} />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08050F]/70 via-transparent to-[#08050F]/10" />
                  <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/90 backdrop-blur">
                    {active.category}
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF9BD1]">Now featuring</p>
                    <h3 className="mt-1 text-3xl font-extrabold text-white drop-shadow sm:text-4xl">{active.title}</h3>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="relative z-10 mt-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="truncate text-xl font-bold text-[#F8F2FC] sm:text-2xl">{active.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-[#B7AABD]">{active.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => detailsOpen ? closeProjectDetails() : chooseProject(active)}
                aria-label={detailsOpen ? 'Close project details' : `Open ${active.title} details`}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#FF4EAE]/70 bg-[#1B0D23] text-[#FF8BCB] shadow-[0_0_20px_rgba(255,22,143,0.22)] transition hover:scale-105 hover:bg-[#FF168F]/15"
              >
                {detailsOpen ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
              </button>
            </div>

            <div className="mt-5 h-[3px] overflow-hidden rounded-full bg-white/15">
              <motion.div className="h-full w-[42%] rounded-full bg-gradient-to-r from-[#7B2CFF] to-[#FF4EAE]" animate={{ opacity: [0.65, 1, 0.65] }} transition={{ duration: 2, repeat: Infinity }} />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-[#887A91]">
              <span>PROJECT {String(PROJECTS.findIndex((p) => p.id === active.id) + 1).padStart(2, '0')}</span>
              <span>SHAGUN RAJ · PORTFOLIO</span>
            </div>
            <Waveform />
          </motion.div>

          {/* Playlist and selected project details */}
          <div className="rounded-[28px] border border-[#A855F7]/40 bg-[linear-gradient(145deg,rgba(24,13,36,0.94),rgba(10,7,17,0.96))] p-4 shadow-[0_25px_90px_rgba(0,0,0,0.42)] backdrop-blur-xl sm:p-6 lg:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF168F] to-[#A855F7] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_22px_rgba(255,22,143,0.24)]">
                <Layers className="h-4 w-4" /> All Projects
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A99AB4]">Select a track to explore</span>
            </div>

            <div className="space-y-2">
              {PROJECTS.map((project, index) => {
                const isActive = project.id === active.id;
                return (
                  <motion.button
                    key={project.id}
                    type="button"
                    onClick={() => chooseProject(project)}
                    initial={{ opacity: 0, x: 18 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: 0.12 + index * 0.1 }}
                    className={`group flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-300 sm:gap-4 sm:p-3.5 ${
                      isActive
                        ? `border-[#FF4EAE]/80 bg-[#FF168F]/[0.09] shadow-[0_0_25px_rgba(255,22,143,0.13)] ${isPreparing ? 'scale-[1.015] ring-1 ring-[#FF4EAE]/45' : ''}`
                        : 'border-white/[0.07] bg-black/15 hover:border-[#A855F7]/45 hover:bg-white/[0.035]'
                    }`}
                  >
                    <div className="h-[66px] w-[92px] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#090711] sm:h-[74px] sm:w-[112px]">
                      <img src={project.image} alt={project.imageAlt} className="h-full w-full object-cover" draggable={false} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-bold text-white sm:text-lg">{project.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-[#B9AEC3] sm:text-sm">{project.subtitle}</p>
                    </div>
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
                      isActive ? 'border-[#FF4EAE] bg-[#FF168F]/15 text-[#FF8BCB] shadow-[0_0_18px_rgba(255,22,143,0.24)]' : 'border-white/25 text-white group-hover:border-[#FF4EAE] group-hover:text-[#FF8BCB]'
                    }`}>
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-[#95879F]">
              <Disc3 className="h-4 w-4 text-[#FF4EAE]" />
              Select a project and press its triangular play icon to explore its details.
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {detailsOpen && (
          <motion.div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#05030A]/72 px-4 py-6 backdrop-blur-[5px] sm:px-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeProjectDetails();
            }}
            role="presentation"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-details-title"
              className="relative w-full max-w-[920px] overflow-hidden rounded-[28px] border border-[#FF4EAE]/80 bg-[linear-gradient(125deg,rgba(23,12,31,0.985),rgba(11,7,18,0.99))] shadow-[0_0_28px_rgba(255,22,143,0.42),0_0_90px_rgba(255,22,143,0.16),0_30px_100px_rgba(0,0,0,0.72)]"
              initial={{ opacity: 0, scale: 0.58, y: 42, filter: 'blur(8px)' }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.86, y: 22, filter: 'blur(6px)' }}
              transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_0%,rgba(255,22,143,0.15),transparent_42%),radial-gradient(ellipse_at_95%_100%,rgba(123,44,255,0.15),transparent_42%)]" />
              <div className="relative grid max-h-[min(82vh,650px)] grid-cols-1 overflow-y-auto md:grid-cols-[minmax(250px,0.78fr)_minmax(0,1.22fr)]">
                <div className="relative flex min-h-[230px] items-center justify-center overflow-hidden border-b border-[#FF4EAE]/25 bg-black/20 p-4 sm:p-5 md:min-h-[470px] md:border-b-0 md:border-r">
                  <div className="pointer-events-none absolute inset-5 rounded-[22px] bg-[#FF168F]/10 blur-2xl" />
                  <div className="relative flex h-full max-h-[430px] w-full items-center justify-center overflow-hidden rounded-[22px] border border-[#FF4EAE]/70 bg-[#08050F] shadow-[0_0_24px_rgba(255,22,143,0.2)]">
                    <img
                      src={active.image}
                      alt={active.imageAlt}
                      className="max-h-[410px] w-full object-contain"
                      draggable={false}
                    />
                  </div>
                </div>

                <div className="relative flex flex-col justify-center p-5 sm:p-7 lg:p-9">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#FF4EAE]/70 bg-[#FF168F]/[0.08] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#FF78BD]">
                      <Layers className="h-3.5 w-3.5" />
                      Project {String(PROJECTS.findIndex((p) => p.id === active.id) + 1).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={closeProjectDetails}
                      aria-label="Close project details"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#FF4EAE]/55 bg-[#FF168F]/[0.08] text-[#FF8BCB] transition hover:scale-105 hover:bg-[#FF168F]/20"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <h3 id="project-details-title" className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {active.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#D8C4E5]">{active.subtitle}</p>

                  <div className="mt-6 space-y-4">
                    <div>
                      <p className="font-semibold text-sm text-[#FF4EAE]">Problem Statement</p>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[#E3D9E9]">{active.problem}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-[#FF4EAE]">How It Solves It</p>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[#E3D9E9]">{active.solution}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-[#FF4EAE]">Tech Stack</p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {active.tech.map((tech) => (
                          <span key={tech} className="rounded-full border border-[#B58AFF]/45 bg-[#160D29]/75 px-3 py-1.5 text-[11px] text-[#F0E5F7]">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
