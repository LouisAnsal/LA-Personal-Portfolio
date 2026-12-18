import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  GraduationCap,
  MapPin,
  Play,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  EDUCATION,
  EXPERIENCE,
  FAITH_INITIATIVE,
  getYouTubeThumb,
  LEADERSHIP,
  PROFILE,
  PUBLICATION,
  SKILLS,
  STATIONS,
  WORKS,
  type StationMeta,
  type WorkItem,
} from '../data/portfolio';

export type ArchiveTab = 'works' | 'cv' | 'connect';

interface StationDrawerProps {
  station: StationMeta | null;
  initialArchiveTab?: ArchiveTab;
  onClose: () => void;
  onPlayWork: (work: WorkItem) => void;
  onJumpStation: (index: number) => void;
}

function WorkCard({
  work,
  onPlay,
  className = '',
}: {
  work: WorkItem;
  onPlay: (w: WorkItem) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onPlay(work)}
      className={`group relative flex w-full cursor-pointer flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0b0b14]/90 text-left transition hover:border-purple-400/50 hover:shadow-[0_14px_32px_-12px_rgba(168,85,247,0.3)] ${className}`}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-900">
        <img
          src={getYouTubeThumb(work.youtubeId)}
          alt={work.title}
          loading="lazy"
          className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090912] via-black/20 to-transparent" />
        <span className="absolute right-3 bottom-3 flex h-8 w-11 items-center justify-center rounded-lg border border-white/25 bg-black/70 text-white backdrop-blur-md transition group-hover:border-purple-300 group-hover:bg-purple-500/60">
          <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current" />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 border-b border-white/8 pb-2">
          <span className="text-[10px] font-medium tracking-[0.14em] text-purple-300 uppercase">
            {work.roleLabel}
          </span>
          <span className="text-[10px] font-medium text-zinc-500">{work.year}</span>
        </div>
        <h4 className="font-title mt-2.5 text-base font-medium leading-snug text-white group-hover:text-purple-100">
          {work.title}
        </h4>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
          {work.subtitle}
        </p>
      </div>
    </button>
  );
}

export function StationDrawer({
  station,
  initialArchiveTab = 'works',
  onClose,
  onPlayWork,
  onJumpStation,
}: StationDrawerProps) {
  const [archiveTab, setArchiveTab] = useState<ArchiveTab>(initialArchiveTab);
  const [workFilter, setWorkFilter] = useState<string>('All');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setArchiveTab(initialArchiveTab);
  }, [initialArchiveTab, station?.id]);

  useEffect(() => {
    if (!station) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [station, onClose]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const musicWorks = WORKS.filter((w) => w.pillar === 'music');
  const designWorks = WORKS.filter((w) => w.pillar === 'design');
  const creativeWorks = WORKS.filter((w) => w.pillar === 'creatives');

  const filterGroups = ['All', 'Audio & Sound', 'Direction & Edits', 'Motion Graphics'];
  const filteredWorks = WORKS.filter((w) => {
    if (workFilter === 'All') return true;
    if (workFilter === 'Audio & Sound') return w.pillar === 'music';
    if (workFilter === 'Direction & Edits') return w.pillar === 'creatives';
    return w.pillar === 'design';
  });

  return (
    <AnimatePresence>
      {station && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${station.name} station details`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/74 p-3 backdrop-blur-lg sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="custom-scroll relative max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/15 bg-[#080810]/95 p-5 shadow-[0_30px_90px_rgba(0,0,0,0.92)] backdrop-blur-2xl sm:p-8"
          >
            {/* Cybercore gradient accent strip */}
            <div
              className="pointer-events-none absolute top-0 right-0 left-0 h-[2px]"
              style={{
                background:
                  'linear-gradient(90deg, transparent, #a855f7, #ec4899, #38bdf8, transparent)',
              }}
            />

            {/* Header */}
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2.5">
                  <span className="text-[10px] font-medium tracking-[0.2em] text-zinc-400 uppercase">
                    {station.code} · {station.eyebrow}
                  </span>
                  <span
                    className="meta-badge"
                    style={{ color: station.accentHex, borderColor: `${station.accentHex}45` }}
                  >
                    {station.metaLabel}
                  </span>
                </div>
                <h2 className="font-title text-4xl font-normal tracking-[-0.03em] text-white sm:text-6xl">
                  {station.name}
                </h2>
                <p className="mt-2 max-w-2xl text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  {station.description}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close station panel"
                className="flex h-9 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-zinc-300 transition hover:border-white/40 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* ================= ORIGIN / ABOUT BENTO ================= */}
            {station.id === 'origin' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="bento-card p-6 md:col-span-7">
                  <span className="text-[10px] font-semibold tracking-[0.16em] text-purple-300 uppercase">
                    {PROFILE.headline}
                  </span>
                  <p className="mt-3 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                    {PROFILE.summary}
                  </p>
                  <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {PROFILE.highlights.map((h) => (
                      <div
                        key={h}
                        className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs font-medium text-zinc-100"
                      >
                        {h}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bento-card flex flex-col justify-between p-6 md:col-span-5">
                  <div>
                    <span className="text-[10px] font-semibold tracking-[0.16em] text-zinc-400 uppercase">
                      Five Pillars
                    </span>
                    <div className="mt-3 space-y-2">
                      {STATIONS.filter((s) => s.isPillar).map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            onJumpStation(s.index);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2 text-left text-xs transition hover:border-white/30 hover:bg-white/[0.08]"
                        >
                          <span className="flex items-center gap-2.5">
                            <span style={{ color: s.accentHex }}>{s.code}</span>
                            <span className="font-medium text-white">{s.name}</span>
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ================= FAITH BENTO ================= */}
            {station.id === 'faith' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                {/* Left column: Core Identity + Theological Explorations stacked one below the other */}
                <div className="flex flex-col gap-4 md:col-span-5">
                  <div className="bento-card flex flex-col justify-between p-6">
                    <div>
                      <span className="text-[10px] font-semibold tracking-[0.18em] text-purple-300 uppercase">
                        Core Identity
                      </span>
                      <div className="mt-4 grid grid-cols-1 gap-2">
                        {station.tags.map((t) => (
                          <div
                            key={t}
                            className="rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-zinc-100"
                          >
                            {t}
                          </div>
                        ))}
                      </div>
                    </div>
                    <blockquote className="mt-5 border-l-2 border-purple-400/60 pl-4 text-sm font-normal leading-snug text-zinc-100">
                      “{station.quote}”
                    </blockquote>
                  </div>

                  <div className="bento-card p-5">
                    <span className="text-[10px] font-semibold tracking-[0.18em] text-sky-300 uppercase">
                      Theological Explorations
                    </span>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-200 sm:text-sm">
                      Passionate about{' '}
                      <strong className="font-semibold text-white">Catholic Apologetics</strong> and{' '}
                      <strong className="font-semibold text-white">
                        St. John Paul II&apos;s Theology of the Body
                      </strong>
                      —articulating faith with intellectual rigor, clarity, and modern storytelling.
                    </p>
                  </div>
                </div>

                {/* Right column: Full-Time Mission */}
                <div className="bento-card flex flex-col justify-between p-6 md:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <span className="text-[10px] font-semibold tracking-[0.18em] text-purple-300 uppercase">
                        Full-Time Mission
                      </span>
                      <span className="text-[11px] font-medium text-zinc-400">
                        Jul 2024 – Jun 2025
                      </span>
                    </div>
                    <h3 className="font-title mt-3 text-xl font-medium text-white sm:text-2xl">
                      International Fulltimer — Jesus Youth International
                    </h3>
                    <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                      <li>• Coordinated youth ministry and grassroots music and media initiatives.</li>
                      <li>• Managed international projects and developed IT/media-based programs.</li>
                      <li>• Mentored young leaders in leadership, creativity, and community-building.</li>
                    </ul>
                  </div>
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <span className="text-[10px] font-medium tracking-[0.12em] text-purple-300 uppercase">
                        Aug 2025 – Present
                      </span>
                      <p className="mt-1 text-sm font-semibold text-white">
                        Coordinator – Zonal Music Ministry
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
                        Leading zonal-level music projects, events, and worship teams.
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <span className="text-[10px] font-medium tracking-[0.12em] text-zinc-400 uppercase">
                        Oct 2022 – Aug 2025
                      </span>
                      <p className="mt-1 text-sm font-semibold text-white">
                        Service Team Member
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
                        Mentored musicians and fostered vibrant creative communities.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom full-width section: Initiatives — Musical Gathering + Instagram Reels */}
                <div className="bento-card p-6 md:col-span-12">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <span className="text-[10px] font-semibold tracking-[0.18em] text-pink-300 uppercase">
                      Initiatives · {FAITH_INITIATIVE.category}
                    </span>
                    <span className="meta-badge text-purple-200">Outreach Program</span>
                  </div>
                  <h3 className="font-title mt-3 text-xl font-medium text-white sm:text-2xl">
                    {FAITH_INITIATIVE.title}
                  </h3>
                  <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-zinc-300 sm:text-sm">
                    {FAITH_INITIATIVE.description}
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {FAITH_INITIATIVE.reels.map((reel) => (
                      <a
                        key={reel.id}
                        href={reel.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-purple-400/50 hover:bg-white/[0.07]"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-gradient-to-br from-purple-500/20 via-pink-500/15 to-sky-500/20 text-purple-200 transition group-hover:border-purple-300/60 group-hover:text-white">
                            <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current" />
                          </span>
                          <div>
                            <span className="block text-[10px] font-medium tracking-[0.14em] text-purple-300 uppercase">
                              {reel.label} · Instagram
                            </span>
                            <span className="mt-0.5 block text-xs font-semibold text-white">
                              {reel.title}
                            </span>
                          </div>
                        </div>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ================= MUSIC BENTO ================= */}
            {station.id === 'music' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="bento-card p-5 md:col-span-4">
                    <div className="flex items-center justify-between">
                      <Award className="h-4 w-4 text-pink-400" />
                      <span className="text-[10px] font-medium tracking-[0.14em] text-pink-300 uppercase">
                        Honor · 2024
                      </span>
                    </div>
                    <h3 className="font-title mt-3 text-lg font-medium text-white">
                      Head of Projects &amp; Innovations
                    </h3>
                    <p className="text-xs text-zinc-300">
                      String Heads Music · Jun 2026 – Present
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                      Leading projects and innovation at the intersection of music, technology, and
                      creative education—plus SARGAM 2024 Individual Champion – Music.
                    </p>
                  </div>

                  <div className="bento-card p-5 md:col-span-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold tracking-[0.16em] text-purple-300 uppercase">
                        Studio Experience
                      </span>
                      <span className="text-[10px] text-zinc-400">Oct 2021 – Mar 2022</span>
                    </div>
                    <h3 className="font-title mt-2 text-lg font-medium text-white">
                      Trainee Sound Engineer
                    </h3>
                    <p className="text-xs text-zinc-300">
                      Freddy&apos;s Audio Video Garage, Kochi
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                      Assisted with independent music and film productions, supporting audio
                      recording, editing, and mixing.
                    </p>
                  </div>

                  <div className="bento-card flex flex-col justify-start p-5 md:col-span-3">
                    <span className="text-[10px] font-semibold tracking-[0.16em] text-sky-300 uppercase">
                      Disciplines
                    </span>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {station.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-zinc-200"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-[10px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">
                    Selected Audio, Score &amp; Sound Design Credits ({musicWorks.length})
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {musicWorks.map((w) => (
                      <WorkCard key={w.id} work={w} onPlay={onPlayWork} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ================= TECH BENTO ================= */}
            {station.id === 'tech' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="bento-card p-6 md:col-span-7">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-sky-400" />
                      <span className="text-[10px] font-semibold tracking-[0.16em] text-sky-300 uppercase">
                        Published Research
                      </span>
                    </div>
                    <span className="text-[11px] text-zinc-400">{PUBLICATION.date}</span>
                  </div>
                  <h3 className="font-title mt-3 text-lg font-medium leading-snug text-white sm:text-xl">
                    {PUBLICATION.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-zinc-400">{PUBLICATION.journal}</p>
                  <p className="mt-3 text-xs leading-relaxed text-zinc-300">
                    Bridging deep neural networks and music technology—investigating automated stem
                    separation architectures with emphasis on Deezer&apos;s Spleeter.
                  </p>
                </div>

                <div className="bento-card flex flex-col justify-between p-6 md:col-span-5">
                  <div>
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-purple-300" />
                        <span className="text-[10px] font-semibold tracking-[0.16em] text-purple-300 uppercase">
                          Academic Distinction
                        </span>
                      </div>
                      <span className="text-[11px] text-zinc-400">2022 – 2024</span>
                    </div>
                    <h3 className="font-title mt-3 text-2xl font-medium text-white">
                      University 1st Rank
                    </h3>
                    <p className="mt-1 text-xs text-zinc-300">
                      M.Voc in Mobile Phone Application Development · CUSAT
                    </p>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
                      <span className="block text-[9px] tracking-[0.12em] text-zinc-400 uppercase">
                        M.Voc CGPA
                      </span>
                      <span className="text-sm font-semibold text-sky-200">8.55 / 10</span>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
                      <span className="block text-[9px] tracking-[0.12em] text-zinc-400 uppercase">
                        B.Sc CS CCPA
                      </span>
                      <span className="text-sm font-semibold text-purple-200">8.87 / 10</span>
                    </div>
                  </div>
                </div>

                <div className="bento-card p-5 md:col-span-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold tracking-[0.16em] text-sky-300 uppercase">
                      Current Role
                    </span>
                    <span className="text-[10px] text-zinc-400">Jun 2026 – Present</span>
                  </div>
                  <h3 className="font-title mt-2 text-lg font-medium text-white">
                    Head of Projects &amp; Innovations — String Heads Music
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-zinc-300">
                    <li>• Drive technology-enabled solutions from concept and prototyping to launch.</li>
                    <li>• Explore digital tools and emerging technologies for creative workflows.</li>
                  </ul>
                </div>

                <div className="bento-card p-5 md:col-span-6">
                  <span className="text-[10px] font-semibold tracking-[0.16em] text-zinc-400 uppercase">
                    Focus Areas &amp; Stack
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      ...station.tags,
                      'Mobile App Development',
                      'Web Applications',
                    ].map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-zinc-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ================= DESIGN BENTO ================= */}
            {station.id === 'design' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="bento-card p-6 md:col-span-6">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-[10px] font-semibold tracking-[0.16em] text-purple-300 uppercase">
                      UI/UX Internship
                    </span>
                    <span className="text-[10px] text-zinc-400">Dec 2023 – Apr 2024</span>
                  </div>
                  <h3 className="font-title mt-3 text-lg font-medium text-white">
                    UI/UX Designer Intern — Algorithma, Kochi
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-300">
                    <li>• Resolved user friction and designed the onboarding flow for a FinTech product.</li>
                    <li>• Built interactive prototypes in Figma and partnered closely with engineering.</li>
                  </ul>
                  <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                    <span className="text-[10px] font-semibold tracking-[0.14em] text-sky-300 uppercase">
                      Learnheros Redesign
                    </span>
                    <p className="mt-1 text-xs text-zinc-300">
                      End-to-end Figma redesign &amp; interactive prototyping of a bidding app.
                    </p>
                  </div>
                </div>

                <div className="flex md:col-span-6">
                  {designWorks.map((w) => (
                    <WorkCard key={w.id} work={w} onPlay={onPlayWork} className="h-full" />
                  ))}
                </div>
              </div>
            )}

            {/* ================= CREATIVES BENTO ================= */}
            {station.id === 'creatives' && (
              <div className="space-y-5">
                <div className="bento-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div>
                    <span className="text-[10px] font-semibold tracking-[0.18em] text-pink-300 uppercase">
                      Visual Storytelling
                    </span>
                    <blockquote className="mt-1 text-lg font-normal text-white">
                      “{station.quote}”
                    </blockquote>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {station.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-medium text-zinc-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {creativeWorks.map((w) => (
                    <WorkCard key={w.id} work={w} onPlay={onPlayWork} />
                  ))}
                </div>
              </div>
            )}

            {/* ================= ARCHIVE & FULL CV ================= */}
            {station.id === 'archive' && (
              <div>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.03] p-1">
                    {(
                      [
                        ['works', 'All Works (8)'],
                        ['cv', 'Full CV & Experience'],
                        ['connect', 'Connect'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setArchiveTab(id)}
                        className={`cursor-pointer rounded-md px-3.5 py-1.5 text-[10px] font-medium tracking-[0.12em] uppercase transition ${archiveTab === id
                          ? 'bg-white/14 text-white'
                          : 'text-zinc-400 hover:text-white'
                          }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <a
                    href={PROFILE.cvUrl}
                    download="Louis-Ansal-CV.pdf"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/18 bg-white/[0.06] px-4 py-2 text-[10px] font-medium tracking-[0.12em] text-white uppercase transition hover:border-white/40 hover:bg-white/[0.12]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download CV (PDF)
                  </a>
                </div>

                {archiveTab === 'works' && (
                  <div>
                    <div className="mb-4 flex flex-wrap gap-2">
                      {filterGroups.map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setWorkFilter(f)}
                          className={`cursor-pointer rounded-md border px-3 py-1 text-[10px] font-medium tracking-[0.12em] uppercase transition ${workFilter === f
                            ? 'border-pink-400/60 bg-pink-500/20 text-white'
                            : 'border-white/10 bg-white/[0.02] text-zinc-400 hover:text-white'
                            }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredWorks.map((w) => (
                        <WorkCard key={w.id} work={w} onPlay={onPlayWork} />
                      ))}
                    </div>
                  </div>
                )}

                {archiveTab === 'cv' && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    <div className="bento-card p-5 md:col-span-12">
                      <span className="text-[10px] font-semibold tracking-[0.16em] text-purple-300 uppercase">
                        {PROFILE.headline}
                      </span>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                        {PROFILE.summary}
                      </p>
                    </div>

                    <div className="bento-card p-5 md:col-span-7">
                      <h3 className="mb-4 text-[10px] font-semibold tracking-[0.18em] text-pink-300 uppercase">
                        Work Experience
                      </h3>
                      <div className="space-y-4">
                        {EXPERIENCE.map((exp) => (
                          <div
                            key={`${exp.role}-${exp.org}`}
                            className="border-l border-white/15 pl-4"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h4 className="text-sm font-semibold text-white">{exp.role}</h4>
                              <span className="text-[10px] text-zinc-400">{exp.period}</span>
                            </div>
                            <p className="mt-0.5 text-xs text-purple-200">
                              {exp.org} · {exp.location}
                            </p>
                            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-zinc-400">
                              {exp.points.map((pt) => (
                                <li key={pt}>• {pt}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4 md:col-span-5">
                      <div className="bento-card p-5">
                        <h3 className="mb-3 text-[10px] font-semibold tracking-[0.18em] text-sky-300 uppercase">
                          Education
                        </h3>
                        <div className="space-y-3">
                          {EDUCATION.map((ed) => (
                            <div
                              key={ed.degree}
                              className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] text-zinc-400">{ed.period}</span>
                                <span className="meta-badge text-sky-200">{ed.badge}</span>
                              </div>
                              <h4 className="mt-1.5 text-sm font-semibold text-white">
                                {ed.degree}
                              </h4>
                              <p className="mt-0.5 text-xs text-zinc-400">{ed.institution}</p>
                              <p className="mt-1.5 text-[10px] font-medium text-purple-200">
                                {ed.highlights.join(' · ')}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bento-card p-5">
                        <h3 className="mb-3 text-[10px] font-semibold tracking-[0.18em] text-purple-300 uppercase">
                          Achievements &amp; Publication
                        </h3>
                        <ul className="space-y-2.5 text-xs text-zinc-300">
                          {ACHIEVEMENTS.map((a) => (
                            <li key={a.title} className="flex items-start justify-between gap-2">
                              <span>
                                <strong className="font-semibold text-white">{a.title}</strong>
                                <span className="block text-[11px] text-zinc-400">{a.subtitle}</span>
                              </span>
                              <span className="text-[10px] text-purple-200">{a.year}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-3.5 border-t border-white/10 pt-3">
                          <span className="text-[10px] font-medium tracking-[0.14em] text-sky-300 uppercase">
                            Publication · {PUBLICATION.date}
                          </span>
                          <p className="mt-1 text-xs text-zinc-200">{PUBLICATION.title}</p>
                        </div>
                      </div>

                      <div className="bento-card p-5">
                        <h3 className="mb-3 text-[10px] font-semibold tracking-[0.18em] text-purple-300 uppercase">
                          Volunteering &amp; Leadership
                        </h3>
                        <div className="space-y-3">
                          {LEADERSHIP.map((l) => (
                            <div key={l.role}>
                              <div className="flex flex-wrap items-baseline justify-between gap-1">
                                <h4 className="text-xs font-semibold text-white">{l.role}</h4>
                                <span className="text-[10px] text-zinc-400">{l.period}</span>
                              </div>
                              <p className="mt-0.5 text-xs text-zinc-400">{l.detail}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="bento-card p-5 md:col-span-12">
                      <h3 className="mb-3.5 text-[10px] font-semibold tracking-[0.18em] text-sky-300 uppercase">
                        Core Skills
                      </h3>
                      <div className="divide-y divide-white/8">
                        {SKILLS.map((sg) => (
                          <div
                            key={sg.group}
                            className="grid grid-cols-1 gap-2 py-3 first:pt-0 last:pb-0 sm:grid-cols-12 sm:items-center sm:gap-4"
                          >
                            <span className="text-[10px] font-semibold tracking-[0.14em] text-zinc-400 uppercase sm:col-span-3">
                              {sg.group}
                            </span>
                            <div className="flex flex-wrap gap-2 sm:col-span-9">
                              {sg.items.map((item) => (
                                <span
                                  key={item}
                                  className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-1 text-[10.5px] font-medium text-zinc-200"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {archiveTab === 'connect' && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    <div className="bento-card flex flex-col justify-between p-6 sm:p-8 md:col-span-8">
                      <div>
                        <span className="text-[10px] font-semibold tracking-[0.18em] text-purple-300 uppercase">
                          Collaborate
                        </span>
                        <h3 className="font-title mt-2 text-3xl font-normal tracking-[-0.03em] text-white sm:text-5xl">
                          Let&apos;s build something resonant.
                        </h3>
                        <p className="mt-2.5 max-w-lg text-xs leading-relaxed text-zinc-300 sm:text-sm">
                          Open to creative technology, AI agentic builds, UI/UX &amp; motion
                          design, sound engineering collaborations, film/media projects, and
                          ministry initiatives.
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/22 bg-white/[0.08] px-4 py-2.5 text-xs font-medium text-white transition hover:border-white/45 hover:bg-white/[0.14]"
                        >
                          {copied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-300" />
                              Copied {PROFILE.email}
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-purple-200" />
                              {PROFILE.email}
                            </>
                          )}
                        </button>
                        <a
                          href={PROFILE.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg border border-white/14 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-zinc-200 transition hover:border-white/35 hover:text-white"
                        >
                          LinkedIn
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>

                    <div className="bento-card flex flex-col justify-between p-6 md:col-span-4">
                      <div>
                        <MapPin className="h-4 w-4 text-pink-300" />
                        <span className="mt-3 block text-[10px] font-semibold tracking-[0.16em] text-zinc-400 uppercase">
                          Location
                        </span>
                        <p className="mt-1 text-lg font-semibold text-white">
                          {PROFILE.location}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onJumpStation(0);
                        }}
                        className="mt-6 w-full cursor-pointer rounded-lg border border-white/15 bg-white/[0.04] py-2.5 text-[10px] font-medium tracking-[0.14em] text-zinc-200 uppercase transition hover:border-white/35 hover:text-white"
                      >
                        Return to Origin ↑
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
