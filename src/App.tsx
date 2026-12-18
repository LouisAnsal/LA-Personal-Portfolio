import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FAITH_INITIATIVE,
  STATIONS,
  WORKS,
  type ReelItem,
  type StationMeta,
  type WorkItem,
} from './data/portfolio';
import { PortfolioWorld } from './engine/PortfolioWorld';
import { AmbientSoundscape } from './audio/soundscape';
import { Preloader } from './components/Preloader';
import { TopHud } from './components/TopHud';
import { StationRail } from './components/StationRail';
import { StationBriefing } from './components/StationBriefing';
import { StationDrawer, type ArchiveTab } from './components/StationDrawer';
import { VideoModal, type MediaPreview } from './components/VideoModal';
import { CustomCursor } from './components/CustomCursor';

interface PortalHistoryState {
  portal: true;
  guard?: boolean;
  station: number;
  drawer: StationMeta['id'] | null;
  tab?: ArchiveTab;
  video: string | null;
}

function buildHash(state: PortalHistoryState): string {
  const st = STATIONS[state.station] ?? STATIONS[0];
  if (state.video) return `#${st.code}-${st.id}/video`;
  if (state.drawer) {
    const dSt = STATIONS.find((s) => s.id === state.drawer) ?? st;
    return `#${dSt.code}-${dSt.id}/explore`;
  }
  return `#${st.code}-${st.id}`;
}

export function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<PortfolioWorld | null>(null);
  const soundRef = useRef<AmbientSoundscape | null>(null);
  const targetStationRef = useRef(0);
  const resumeSoundAfterVideoRef = useRef(false);

  // Strict station-by-station scroll lock refs:
  // While transitLockRef is true (camera moving between stations), all scroll/swipe/arrow inputs are ignored.
  // gestureConsumedRef also blocks continuous long scrolls / trackpad inertia tails until settled.
  const transitLockRef = useRef(false);
  const dockedAtTimeRef = useRef(0);
  const gestureConsumedRef = useRef(false);
  const lastStepDirRef = useRef(0);
  const prevAbsDeltaRef = useRef(0);
  const wheelQuietTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const touchSteppedRef = useRef(false);

  const [entered, setEntered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);

  const [drawerStation, setDrawerStation] = useState<StationMeta | null>(null);
  const [archiveTab, setArchiveTab] = useState<ArchiveTab>('works');
  const [activeMedia, setActiveMedia] = useState<MediaPreview | null>(null);

  // Mirror latest UI states into refs for popstate & Escape coordination
  const enteredRef = useRef(entered);
  enteredRef.current = entered;
  const drawerStationRef = useRef(drawerStation);
  drawerStationRef.current = drawerStation;
  const archiveTabRef = useRef(archiveTab);
  archiveTabRef.current = archiveTab;
  const activeMediaRef = useRef(activeMedia);
  activeMediaRef.current = activeMedia;
  const webglFallbackRef = useRef(webglFallback);
  webglFallbackRef.current = webglFallback;

  const activeStation = STATIONS[activeIndex] ?? STATIONS[0];
  const isOverlayOpen = !entered || drawerStation !== null || activeMedia !== null;

  const pushPortalHistory = useCallback((next: PortalHistoryState, replace = false) => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.pathname}${window.location.search}${buildHash(next)}`;
    if (replace) {
      window.history.replaceState(next, '', url);
    } else {
      window.history.pushState(next, '', url);
    }
  }, []);

  // Initialize Three.js world & audio
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const sound = new AmbientSoundscape();
    soundRef.current = sound;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const world = new PortfolioWorld(container, {
      onProgress: (t, idx, _vel, underwater, isDocked) => {
        setProgress(t);
        setActiveIndex((prev) => (prev === idx ? prev : idx));
        sound.setFlightState(underwater, isDocked);

        // Release transit lock only once the camera has physically docked at the target station
        if (isDocked && idx === targetStationRef.current && transitLockRef.current) {
          transitLockRef.current = false;
          dockedAtTimeRef.current = performance.now();
        }
      },
      onSurfaceCross: (goingUnderwater) => {
        sound.playPlunge(goingUnderwater);
      },
      onError: () => setWebglFallback(true),
    });
    world.setReducedMotion(reducedMotion);
    worldRef.current = world;

    let raf = 0;
    const syncAudio = () => {
      if (worldRef.current && soundRef.current) {
        worldRef.current.setAudioLevel(soundRef.current.getEnergy());
      }
      raf = requestAnimationFrame(syncAudio);
    };
    raf = requestAnimationFrame(syncAudio);

    return () => {
      cancelAnimationFrame(raf);
      if (wheelQuietTimerRef.current) window.clearTimeout(wheelQuietTimerRef.current);
      world.dispose();
      sound.dispose();
      worldRef.current = null;
      soundRef.current = null;
    };
  }, []);

  /** Moves 3D camera to a station and locks scroll until arrival */
  const applyStationMove = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(STATIONS.length - 1, index));
    if (
      !webglFallbackRef.current &&
      (clamped !== targetStationRef.current || !worldRef.current?.isDocked())
    ) {
      transitLockRef.current = true;
    }
    targetStationRef.current = clamped;
    worldRef.current?.goToStation(clamped);
    setActiveIndex(clamped);
  }, []);

  /** User-initiated station navigation (pushes browser history entry) */
  const goToStation = useCallback(
    (index: number, replaceHistory = false) => {
      const clamped = Math.max(0, Math.min(STATIONS.length - 1, index));
      const changed = clamped !== targetStationRef.current;
      applyStationMove(clamped);
      if (enteredRef.current && (changed || replaceHistory)) {
        pushPortalHistory(
          {
            portal: true,
            station: clamped,
            drawer: null,
            video: null,
          },
          replaceHistory
        );
      }
    },
    [applyStationMove, pushPortalHistory]
  );

  // Browser Back / Forward navigation handler (prevents Back button from closing webpage)
  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      if (!enteredRef.current) return;

      const st = e.state as PortalHistoryState | null;

      // Resume soundtrack if we just popped out of an active video/reel modal
      if (activeMediaRef.current && (!st || !st.video)) {
        if (resumeSoundAfterVideoRef.current) {
          resumeSoundAfterVideoRef.current = false;
          soundRef.current?.enable().then(() => setSoundOn(true));
        }
      }

      // Hit root guard entry (or pre-portal entry): keep user safely at Origin without exiting the page
      if (!st || !st.portal || st.guard) {
        setActiveMedia(null);
        setDrawerStation(null);
        applyStationMove(0);
        pushPortalHistory({
          portal: true,
          guard: false,
          station: 0,
          drawer: null,
          video: null,
        });
        return;
      }

      // Restore video or reel state
      if (st.video) {
        if (st.video.startsWith('reel:')) {
          const reelId = st.video.slice(5);
          const foundReel = FAITH_INITIATIVE.reels.find((r) => r.id === reelId) ?? null;
          if (foundReel && soundRef.current?.isEnabled()) {
            resumeSoundAfterVideoRef.current = true;
            soundRef.current.disable();
            setSoundOn(false);
          }
          setActiveMedia(foundReel ? { kind: 'reel', reel: foundReel } : null);
        } else {
          const foundWork = WORKS.find((w) => w.id === st.video) ?? null;
          if (foundWork && soundRef.current?.isEnabled()) {
            resumeSoundAfterVideoRef.current = true;
            soundRef.current.disable();
            setSoundOn(false);
          }
          setActiveMedia(foundWork ? { kind: 'work', work: foundWork } : null);
        }
      } else {
        setActiveMedia(null);
      }

      // Restore drawer state
      if (st.drawer) {
        const foundStation = STATIONS.find((s) => s.id === st.drawer) ?? null;
        if (st.tab) setArchiveTab(st.tab);
        setDrawerStation(foundStation);
      } else {
        setDrawerStation(null);
      }

      // Restore 3D station position
      if (typeof st.station === 'number') {
        applyStationMove(st.station);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [applyStationMove, pushPortalHistory]);

  // Strict per-station locked wheel, touch, and keyboard navigation
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      worldRef.current?.setPointer(nx, ny);
    };

    const onWheel = (e: WheelEvent) => {
      if (isOverlayOpen) return;
      e.preventDefault();

      const rawDelta = e.deltaY * (e.deltaMode === 1 ? 28 : 1);
      const absDelta = Math.abs(rawDelta);
      if (absDelta < 4) return;

      // Release gesture lock once scrolling completely pauses for 180ms
      if (wheelQuietTimerRef.current) window.clearTimeout(wheelQuietTimerRef.current);
      wheelQuietTimerRef.current = window.setTimeout(() => {
        gestureConsumedRef.current = false;
        prevAbsDeltaRef.current = 0;
      }, 180);

      // 1. HARD FLIGHT LOCK: Completely ignore any scrolls made while moving between stations
      const world = worldRef.current;
      if (!world || transitLockRef.current || !world.isDocked()) {
        prevAbsDeltaRef.current = absDelta;
        return;
      }

      const dir = rawDelta > 0 ? 1 : -1;
      const now = performance.now();

      // 2. CONTINUOUS LONG-SCROLL / INERTIA LOCK:
      // After docking, if the previous scroll stream never paused, only unlock on a distinct new flick
      // or an intentional direction reversal after settling—never on a single continuous long scroll.
      if (gestureConsumedRef.current) {
        const settledMs = now - dockedAtTimeRef.current;
        const isDistinctNewFlick =
          settledMs > 220 &&
          absDelta > prevAbsDeltaRef.current * 1.75 &&
          absDelta >= 20;
        const isIntentionalReverse =
          settledMs > 160 && dir !== lastStepDirRef.current && absDelta >= 14;

        if (isDistinctNewFlick || isIntentionalReverse) {
          gestureConsumedRef.current = false;
        } else {
          prevAbsDeltaRef.current = absDelta;
          return;
        }
      }

      prevAbsDeltaRef.current = absDelta;

      if (absDelta >= 10) {
        const nextIdx = Math.max(
          0,
          Math.min(STATIONS.length - 1, targetStationRef.current + dir)
        );
        if (nextIdx !== targetStationRef.current) {
          gestureConsumedRef.current = true;
          lastStepDirRef.current = dir;
          goToStation(nextIdx);
        }
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (isOverlayOpen) return;
      // Ignore new touch gestures initiated while still flying between stations
      if (transitLockRef.current || !worldRef.current?.isDocked()) {
        touchStartYRef.current = null;
        touchSteppedRef.current = true;
        return;
      }
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
      touchSteppedRef.current = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isOverlayOpen || touchStartYRef.current === null || touchSteppedRef.current) return;
      if (transitLockRef.current || !worldRef.current?.isDocked()) return;

      const y = e.touches[0]?.clientY ?? touchStartYRef.current;
      const dy = touchStartYRef.current - y;
      if (Math.abs(dy) > 36) {
        touchSteppedRef.current = true;
        const dir = dy > 0 ? 1 : -1;
        const nextIdx = Math.max(
          0,
          Math.min(STATIONS.length - 1, targetStationRef.current + dir)
        );
        if (nextIdx !== targetStationRef.current) {
          goToStation(nextIdx);
        }
      }
    };

    const onTouchEnd = () => {
      touchStartYRef.current = null;
      touchSteppedRef.current = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isOverlayOpen) return;
      // Lock keyboard stepping until the camera docks at the current target station
      if (transitLockRef.current || !worldRef.current?.isDocked()) {
        if (
          e.key === 'ArrowDown' ||
          e.key === 'ArrowRight' ||
          e.key === 'PageDown' ||
          e.key === 'ArrowUp' ||
          e.key === 'ArrowLeft' ||
          e.key === 'PageUp'
        ) {
          e.preventDefault();
        }
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goToStation(targetStationRef.current + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goToStation(targetStationRef.current - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToStation(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToStation(STATIONS.length - 1);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOverlayOpen, goToStation]);

  const handleEnter = async (withSound: boolean) => {
    setEntered(true);
    enteredRef.current = true;

    // Seed a guard history entry + active Origin entry so Back button navigates in-app instead of closing the page
    const baseUrl = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(
      {
        portal: true,
        guard: true,
        station: 0,
        drawer: null,
        video: null,
      } satisfies PortalHistoryState,
      '',
      baseUrl
    );
    pushPortalHistory({
      portal: true,
      guard: false,
      station: 0,
      drawer: null,
      video: null,
    });

    if (withSound) {
      await soundRef.current?.enable();
      setSoundOn(true);
    }
  };

  const handleToggleSound = async () => {
    if (!soundRef.current) return;
    if (soundRef.current.isEnabled()) {
      soundRef.current.disable();
      setSoundOn(false);
    } else {
      await soundRef.current.enable();
      setSoundOn(true);
    }
  };

  const handleOpenStationDrawer = (station: StationMeta, tab?: ArchiveTab) => {
    if (tab) setArchiveTab(tab);
    setDrawerStation(station);
    pushPortalHistory({
      portal: true,
      station: targetStationRef.current,
      drawer: station.id,
      tab: tab ?? archiveTabRef.current,
      video: null,
    });
  };

  const handleOpenArchive = (tab: ArchiveTab) => {
    const archiveStation = STATIONS[STATIONS.length - 1];
    // If another drawer is already open, replace its history entry instead of stacking duplicate drawers
    const alreadyInDrawer = drawerStationRef.current !== null;
    setArchiveTab(tab);
    setDrawerStation(archiveStation);
    pushPortalHistory(
      {
        portal: true,
        station: targetStationRef.current,
        drawer: archiveStation.id,
        tab,
        video: null,
      },
      alreadyInDrawer
    );
  };

  const handleCloseDrawer = () => {
    // If a video/reel modal is open on top, let Escape/close affect only the modal first
    if (activeMediaRef.current) return;
    const st = window.history.state as PortalHistoryState | null;
    if (st?.portal && st.drawer && !st.video) {
      window.history.back();
    } else {
      setDrawerStation(null);
    }
  };

  const handleDrawerJumpStation = (index: number) => {
    setDrawerStation(null);
    // Replace the open drawer history entry with the destination station
    goToStation(index, true);
  };

  const pauseAudioForMedia = () => {
    if (soundRef.current?.isEnabled()) {
      resumeSoundAfterVideoRef.current = true;
      soundRef.current.disable();
      setSoundOn(false);
    } else {
      resumeSoundAfterVideoRef.current = false;
    }
  };

  const handlePlayWork = (work: WorkItem) => {
    pauseAudioForMedia();
    setActiveMedia({ kind: 'work', work });
    pushPortalHistory({
      portal: true,
      station: targetStationRef.current,
      drawer: drawerStationRef.current?.id ?? null,
      tab: archiveTabRef.current,
      video: work.id,
    });
  };

  const handlePlayReel = (reel: ReelItem) => {
    pauseAudioForMedia();
    setActiveMedia({ kind: 'reel', reel });
    pushPortalHistory({
      portal: true,
      station: targetStationRef.current,
      drawer: drawerStationRef.current?.id ?? null,
      tab: archiveTabRef.current,
      video: `reel:${reel.id}`,
    });
  };

  const handleCloseMedia = async () => {
    const st = window.history.state as PortalHistoryState | null;
    if (st?.portal && st.video) {
      window.history.back();
      return;
    }
    setActiveMedia(null);
    if (resumeSoundAfterVideoRef.current) {
      resumeSoundAfterVideoRef.current = false;
      await soundRef.current?.enable();
      setSoundOn(true);
    }
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#050509] select-none">
      {/* Three.js WebGL Canvas Mount */}
      <div
        ref={mountRef}
        className="fixed inset-0 z-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Graceful CSS Fallback if WebGL is unavailable */}
      {webglFallback && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 transition-all duration-1000"
          style={{
            background: `radial-gradient(ellipse at 50% 42%, ${activeStation.accentHex}38 0%, ${activeStation.secondaryHex}18 36%, #050509 78%)`,
          }}
        />
      )}

      {/* Subtle vignette & film grain */}
      <div className="ethereal-vignette" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      {/* Top HUD */}
      {entered && (
        <TopHud
          station={activeStation}
          soundOn={soundOn}
          onToggleSound={handleToggleSound}
          onGoHome={() => {
            if (drawerStationRef.current) {
              handleDrawerJumpStation(0);
            } else {
              goToStation(0);
            }
          }}
          onOpenArchive={handleOpenArchive}
        />
      )}

      {/* Open Left/Right Station Title Layout (no floating card box) */}
      <StationBriefing
        station={activeStation}
        hidden={!entered || drawerStation !== null}
        onExplore={() => {
          handleOpenStationDrawer(
            activeStation,
            activeStation.id === 'archive' ? 'works' : undefined
          );
        }}
      />

      {/* Right-Side Station List & Vertical Rail */}
      {entered && (
        <StationRail
          activeIndex={activeIndex}
          progress={progress}
          onSelect={(idx) => {
            if (drawerStationRef.current) {
              handleDrawerJumpStation(idx);
            } else {
              goToStation(idx);
            }
          }}
        />
      )}

      {/* Expanded Bento Box Station Drawer */}
      <StationDrawer
        station={drawerStation}
        initialArchiveTab={archiveTab}
        onClose={handleCloseDrawer}
        onPlayWork={handlePlayWork}
        onPlayReel={handlePlayReel}
        onJumpStation={handleDrawerJumpStation}
      />

      {/* Cinema YouTube & Instagram Reel Modal */}
      <VideoModal media={activeMedia} onClose={handleCloseMedia} />

      {/* Entry Preloader */}
      <Preloader visible={!entered} onEnter={handleEnter} />

      {/* Custom subtle cursor */}
      <CustomCursor />
    </main>
  );
}

export default App;
