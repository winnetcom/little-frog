import { useCallback, useEffect, useRef, useState } from "react";
import { AUTHOR_CREDIT, PAGES, type StoryPage } from "./book";

const STORY_START = 0;
const FADE_MS = 1000;
const AUTO_NEXT_MS = 2000;
const CLIP_HOLD = 0.04;
const SWIPE_MIN_PX = 48;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function IconChevronLeft() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="m15 18-6-6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconChevronRight() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="m9 18 6-6-6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconPlay() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden>
      <path d="M8 5v14l11-7L8 5z" fill="currentColor" />
    </svg>
  );
}

function IconPause() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden>
      <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
      <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
    </svg>
  );
}

function IconRestart() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M3 3v5h5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PageArt({
  page,
  live = false,
  singing = false,
  videoRef,
  priority = false,
}: {
  page: StoryPage;
  live?: boolean;
  singing?: boolean;
  videoRef?: React.RefObject<HTMLVideoElement | null>;
  priority?: boolean;
}) {
  const hasClip = live && Boolean(page.video);
  return (
    <div className="art">
      <img
        src={page.image}
        alt={page.verse}
        draggable={false}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
      />
      {hasClip ? (
        <video
          ref={videoRef}
          src={page.video}
          muted
          playsInline
          preload="metadata"
          poster={page.image}
          className={singing ? "on" : undefined}
          onEnded={(event) => {
            const clip = event.currentTarget;
            const hold = Math.max(0, (clip.duration || 1) - CLIP_HOLD);
            clip.pause();
            try {
              clip.currentTime = hold;
            } catch {
              /* ignore */
            }
          }}
        />
      ) : null}
    </div>
  );
}

export function StoryReader() {
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);
  const [incoming, setIncoming] = useState<number | null>(null);
  const [singing, setSinging] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const fadeTimer = useRef<number | null>(null);
  const autoTimer = useRef<number | null>(null);
  const busy = useRef(false);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const [landscape, setLandscape] = useState(false);

  const showCover = !started;
  const page = PAGES[index];
  const isLast = index === PAGES.length - 1;
  const isFirstStory = index <= STORY_START;
  const incomingPage = incoming != null ? PAGES[incoming] : null;

  const clearFadeTimer = () => {
    if (fadeTimer.current != null) {
      window.clearTimeout(fadeTimer.current);
      fadeTimer.current = null;
    }
  };

  const clearAutoTimer = () => {
    if (autoTimer.current != null) {
      window.clearTimeout(autoTimer.current);
      autoTimer.current = null;
    }
  };

  const playIndex = useCallback((nextIndex: number) => {
    const el = audioRef.current;
    const next = PAGES[nextIndex];
    if (!el || !next) return;
    clearAutoTimer();
    el.pause();
    el.src = next.audio;
    el.load();
    el.currentTime = 0;
    setProgress(0);
    setEnded(false);
    setSinging(false);
    const clip = videoRef.current;
    if (clip) {
      clip.pause();
      clip.currentTime = 0;
    }
    const promise = el.play();
    if (promise) {
      promise.then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }, []);

  const stopAudio = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    el.pause();
    setPlaying(false);
  }, []);

  const finishFade = useCallback(
    (nextIndex: number, autoPlay: boolean) => {
      setIndex(nextIndex);
      setFading(false);
      setIncoming(null);
      setSinging(false);
      busy.current = false;
      setEnded(false);
      setProgress(0);
      if (autoPlay) playIndex(nextIndex);
      else stopAudio();
    },
    [playIndex, stopAudio],
  );

  const goTo = useCallback(
    (nextIndex: number, autoPlay: boolean, animate = true) => {
      const clamped = Math.max(STORY_START, Math.min(PAGES.length - 1, nextIndex));
      if (clamped === index && started) return;
      if (busy.current) return;
      clearAutoTimer();

      const canFade = animate && started && clamped !== index && !prefersReducedMotion();
      if (!canFade) {
        setIndex(clamped);
        setEnded(false);
        setProgress(0);
        setSinging(false);
        if (autoPlay) {
          setStarted(true);
          playIndex(clamped);
        } else {
          stopAudio();
        }
        return;
      }

      busy.current = true;
      stopAudio();
      setIncoming(clamped);
      setFading(true);
      clearFadeTimer();
      fadeTimer.current = window.setTimeout(() => {
        finishFade(clamped, autoPlay);
      }, FADE_MS);
    },
    [finishFade, index, playIndex, started, stopAudio],
  );

  const togglePlay = useCallback(() => {
    const el = audioRef.current;
    if (!el || busy.current) return;
    setStarted(true);
    clearAutoTimer();
    if (!el.src.includes(PAGES[index].audio)) {
      playIndex(index);
      return;
    }
    if (el.paused) {
      const promise = el.play();
      if (promise) {
        promise
          .then(() => {
            setPlaying(true);
            setEnded(false);
          })
          .catch(() => setPlaying(false));
      }
    } else {
      el.pause();
      setPlaying(false);
    }
  }, [index, playIndex]);

  const startReading = useCallback(() => {
    setStarted(true);
    setIndex(STORY_START);
    playIndex(STORY_START);
  }, [playIndex]);

  const nextPage = useCallback(() => {
    if (showCover) {
      startReading();
      return;
    }
    if (busy.current) return;
    if (isLast) {
      clearAutoTimer();
      stopAudio();
      setStarted(false);
      setEnded(false);
      setProgress(0);
      setIndex(0);
      setFading(false);
      setIncoming(null);
      setSinging(false);
      return;
    }
    goTo(index + 1, true);
  }, [goTo, index, isLast, showCover, startReading, stopAudio]);

  const prevPage = useCallback(() => {
    if (isFirstStory || busy.current) return;
    goTo(index - 1, started);
  }, [goTo, index, isFirstStory, started]);

  useEffect(() => {
    const root = document.documentElement;
    const syncViewport = () => {
      const vv = window.visualViewport;
      const raw = vv?.height ?? window.innerHeight;
      // Ignore transient 0-height readings in iOS standalone / rotate.
      const height = Math.max(Math.round(raw || window.innerHeight), 100);
      root.style.setProperty("--app-height", `${height}px`);
      if (document.body) {
        document.body.style.height = `${height}px`;
      }
    };
    syncViewport();
    window.visualViewport?.addEventListener("resize", syncViewport);
    window.visualViewport?.addEventListener("scroll", syncViewport);
    window.addEventListener("orientationchange", syncViewport);
    return () => {
      window.visualViewport?.removeEventListener("resize", syncViewport);
      window.visualViewport?.removeEventListener("scroll", syncViewport);
      window.removeEventListener("orientationchange", syncViewport);
    };
  }, []);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const fit = () => {
      const width = slot.clientWidth;
      const height = slot.clientHeight;
      if (width < 8 || height < 8) return;
      setLandscape(width > height);
      const widthFromHeight = (height * 2) / 3;
      if (widthFromHeight <= width) {
        setFrame({ width: widthFromHeight, height });
        return;
      }
      setFrame({ width, height: (width * 3) / 2 });
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(slot);
    return () => observer.disconnect();
  }, [showCover]);

  useEffect(
    () => () => {
      clearFadeTimer();
      clearAutoTimer();
    },
    [],
  );

  useEffect(() => {
    const warm = (target: StoryPage | undefined, withVideo: boolean) => {
      if (!target) return;
      const img = new Image();
      img.decoding = "async";
      img.src = target.image;
      const audio = new Audio();
      audio.preload = "auto";
      audio.src = target.audio;
      if (withVideo && target.video) {
        const vid = document.createElement("video");
        vid.preload = "metadata";
        vid.muted = true;
        vid.playsInline = true;
        vid.src = target.video;
      }
    };
    warm(PAGES[index + 1], true);
    warm(PAGES[index - 1], false);
  }, [index]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "Enter") {
        event.preventDefault();
        nextPage();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        prevPage();
      } else if (event.key === " ") {
        event.preventDefault();
        if (showCover) startReading();
        else togglePlay();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nextPage, prevPage, showCover, startReading, togglePlay]);

  const onTouchStart = (event: React.TouchEvent) => {
    if (showCover || busy.current) return;
    const touch = event.changedTouches[0];
    touchStartX.current = touch?.clientX ?? null;
    touchStartY.current = touch?.clientY ?? null;
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    if (showCover || busy.current) return;
    const startX = touchStartX.current;
    const startY = touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (startX == null || startY == null) return;
    const touch = event.changedTouches[0];
    const endX = touch?.clientX ?? startX;
    const endY = touch?.clientY ?? startY;
    const deltaX = endX - startX;
    const deltaY = endY - startY;
    if (Math.abs(deltaX) < SWIPE_MIN_PX) return;
    if (Math.abs(deltaX) < Math.abs(deltaY) * 1.15) return;
    if (deltaX < 0) nextPage();
    else prevPage();
  };

  return (
    <div className="reader">
      <audio
        ref={audioRef}
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={(event) => {
          setPlaying(false);
          // Cancel a pending auto-advance on user pause, but not when
          // the track naturally ends (browsers also fire pause then).
          if (!event.currentTarget.ended) clearAutoTimer();
          const clip = videoRef.current;
          if (clip && !clip.paused) clip.pause();
        }}
        onEnded={() => {
          setPlaying(false);
          setEnded(true);
          setProgress(1);
          if (index >= PAGES.length - 1) return;
          clearAutoTimer();
          autoTimer.current = window.setTimeout(() => {
            autoTimer.current = null;
            goTo(index + 1, true);
          }, AUTO_NEXT_MS);
        }}
        onTimeUpdate={(event) => {
          const el = event.currentTarget;
          if (!el.duration) return;
          setProgress(el.currentTime / el.duration);
          const startAt = PAGES[index].videoAt;
          const clip = videoRef.current;
          if (startAt == null || !clip || !PAGES[index].video || prefersReducedMotion()) {
            return;
          }
          const elapsed = el.currentTime - startAt;
          const duration = Number.isFinite(clip.duration) && clip.duration > 0 ? clip.duration : 10;
          const holdAt = Math.max(0, duration - CLIP_HOLD);

          if (elapsed < 0) {
            setSinging(false);
            if (!clip.paused) clip.pause();
            return;
          }

          setSinging(true);

          if (elapsed >= holdAt) {
            if (Math.abs(clip.currentTime - holdAt) > 0.03) {
              try {
                clip.currentTime = holdAt;
              } catch {
                /* ignore */
              }
            }
            if (!clip.paused) clip.pause();
            return;
          }

          if (!el.paused) {
            if (Math.abs(clip.currentTime - elapsed) > 0.15) {
              try {
                clip.currentTime = Math.min(elapsed, holdAt);
              } catch {
                /* ignore */
              }
            }
            if (clip.paused) {
              const play = clip.play();
              if (play) play.catch(() => {});
            }
          } else if (!clip.paused) {
            clip.pause();
          }
        }}
      />

      <div
        className={`stage-wrap ${showCover ? "cover" : "reading"}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div ref={slotRef} className="slot">
          <div
            className="book-stage"
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: frame.width || undefined,
              height: frame.height || undefined,
              transform: "translate(-50%, -50%)",
            }}
          >
            {fading && incomingPage ? (
              <div className="book-page page-under">
                <PageArt page={incomingPage} />
              </div>
            ) : null}

            <div className={`book-page${fading ? " page-fade-out" : ""}`}>
              <PageArt page={page} live singing={singing} videoRef={videoRef} priority />
            </div>

          </div>
        </div>
      </div>

      {showCover ? (
        <div className="cover-cta">
          <p className="cover-credit">{AUTHOR_CREDIT}</p>
          <button type="button" className="btn btn-gold btn-xl" onClick={startReading}>
            Start
          </button>
        </div>
      ) : null}

      {!showCover ? (
        <div className={`controls${landscape ? " landscape" : ""}`}>
          <div className="controls-inner">
            <div className="page-label">
              {index + 1} / {PAGES.length}
            </div>
            <div className="progress">
              <span style={{ width: `${Math.max(progress * 100, 0)}%` }} />
            </div>
            <div className="dots" aria-hidden>
              {PAGES.map((item, i) => (
                <span key={item.id} className={`dot${i === (incoming ?? index) ? " active" : ""}`} />
              ))}
            </div>
            <div className="nav-row">
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                aria-label="Previous page"
                disabled={isFirstStory || fading}
                onClick={prevPage}
              >
                <IconChevronLeft />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                aria-label={playing ? "Pause narration" : "Play narration"}
                disabled={fading}
                onClick={togglePlay}
              >
                {playing ? <IconPause /> : <IconPlay />}
              </button>
              <button
                type="button"
                className={`btn btn-gold btn-lg${ended && !isLast ? " glow-next" : ""}`}
                aria-label={isLast ? "Read the story again" : "Next page"}
                disabled={fading}
                onClick={nextPage}
              >
                {isLast ? (
                  <>
                    <IconRestart />
                    Read again
                  </>
                ) : (
                  <>
                    Next page
                    <IconChevronRight />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
