import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Play, Lock, Check, Star, Trophy, Gift,
  X, Loader2, Zap, Book, Flame,
  Youtube, Maximize, Minimize, Volume2, VolumeX
} from 'lucide-react';
import { courseAPI, rewardsAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';
import SEO from '../components/SEO';
import LectureQuiz from '../components/LectureQuiz';
import { formatDuration, normalizeTitle, pluralize } from '../utils/helpers';

/* =========================================================
   RESPONSIVE VIEWPORT HOOK
========================================================= */

function useViewport() {
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    const handleResize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return {
    ...viewport,
    isMobile: viewport.width < 640,
    isTablet: viewport.width >= 640 && viewport.width < 1024,
    isDesktop: viewport.width >= 1024,
  };
}

/* =========================================================
   YOUTUBE VIDEO HELPERS
========================================================= */

function getYouTubeId(url) {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

function isYouTubeUrl(url) {
  return !!(url && (url.includes('youtube.com') || url.includes('youtu.be')));
}

/* =========================================================
   VIDEO PLAYER MODAL
========================================================= */

function VideoPlayerModal({ resource, onClose, onProgressUpdate }) {
  const [videoId, setVideoId] = useState(null);
  const [tokenError, setTokenError] = useState('');
  const [isMobileLandscape, setIsMobileLandscape] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const [watchProgress, setWatchProgress] = useState({ percentage: 0, isCompleted: false });

  const isFullscreenView = isFullscreen || isMobileLandscape;

  const saveCurrentProgress = async () => {
    const player = playerRef.current;
    if (player && typeof player.getCurrentTime === 'function' && typeof player.getDuration === 'function') {
      try {
        const currentTime = player.getCurrentTime();
        const duration = player.getDuration();

        if (duration > 0 && currentTime > 0) {
          const res = await courseAPI.updateLectureProgress(resource._id, {
            watchedDuration: currentTime,
            totalDuration: duration,
            courseId: resource.courseId,
            moduleId: resource.moduleId
          });

          const prog = res.data?.data?.progress;
          if (prog && onProgressUpdate) {
            onProgressUpdate(resource._id, prog);
          }
          return prog;
        }
      } catch (err) {
        console.error('Failed to save progress:', err);
      }
    }
  };

  const handleClose = async () => {
    await saveCurrentProgress();
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch { /* ignore */ }
    }
    onClose();
  };

  useEffect(() => {
    return () => {
      if (playerRef.current) {
        saveCurrentProgress();
      }
    };
  }, []);

  useEffect(() => {
    const checkOrientation = () => {
      const mobileLandscape = window.innerWidth > window.innerHeight && window.innerHeight <= 540;
      setIsMobileLandscape(mobileLandscape);
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    checkOrientation();

    if (window.screen?.orientation) {
      window.screen.orientation.addEventListener('change', checkOrientation);
    }
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      if (window.screen?.orientation) {
        window.screen.orientation.removeEventListener('change', checkOrientation);
      }
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const goFullscreenLandscape = async () => {
    try {
      if (containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
      if (window.screen?.orientation?.lock) {
        await window.screen.orientation.lock('landscape');
      }
      setIsFullscreen(true);
    } catch {
      setIsFullscreen(true);
    }
  };

  const exitFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
      if (window.screen?.orientation?.unlock) {
        window.screen.orientation.unlock();
      }
    } catch { /* ignore */ }
    setIsFullscreen(false);
  };

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  useEffect(() => {
    if (!videoId || !resource?._id) return;

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }

    let player;
    let progressInterval;
    let lastProgress = 0;

    const initPlayer = () => {
      const iframe = containerRef.current?.querySelector('iframe');
      if (!iframe || !window.YT?.Player) return;

      player = new window.YT.Player(iframe, {
        events: {
          onReady: () => {
            playerRef.current = player;

            progressInterval = setInterval(() => {
              if (player && typeof player.getCurrentTime === 'function' && typeof player.getDuration === 'function') {
                const currentTime = player.getCurrentTime();
                const duration = player.getDuration();

                if (duration > 0) {
                  const percentage = Math.floor((currentTime / duration) * 100);

                  if (percentage > lastProgress + 5 || percentage >= 95) {
                    lastProgress = percentage;

                    setWatchProgress({
                      percentage,
                      isCompleted: percentage >= 95
                    });

                    courseAPI.updateLectureProgress(resource._id, {
                      watchedDuration: currentTime,
                      totalDuration: duration,
                      courseId: resource.courseId,
                      moduleId: resource.moduleId
                    }).then(res => {
                      const prog = res.data?.data?.progress;
                      if (prog && onProgressUpdate) {
                        onProgressUpdate(resource._id, prog);
                      }
                    }).catch(err => {
                      console.error('Failed to update progress:', err);
                    });
                  }
                }
              }
            }, 5000);
          },
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.ENDED) {
              const duration = player.getDuration();
              courseAPI.updateLectureProgress(resource._id, {
                watchedDuration: duration,
                totalDuration: duration,
                courseId: resource.courseId,
                moduleId: resource.moduleId
              }).then(res => {
                setWatchProgress({ percentage: 100, isCompleted: true });
                const prog = res.data?.data?.progress;
                if (prog && onProgressUpdate) {
                  onProgressUpdate(resource._id, prog);
                }
              });
            }
          }
        }
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      if (progressInterval) clearInterval(progressInterval);
      if (player && typeof player.destroy === 'function') {
        try {
          player.destroy();
        } catch {
          // Ignore
        }
      }
    };
  }, [videoId, resource?._id, resource?.courseId, resource?.moduleId]);

  useEffect(() => {
    let cancelled = false;

    if (resource?._id) {
      courseAPI.getSecureVideoUrl(resource._id)
        .then(res => {
          if (!cancelled) {
            const token = res.data?.data?.token;
            if (!token) {
              setTokenError('Failed to get video token');
              return;
            }
            return courseAPI.playVideoWithToken(token);
          }
        })
        .then(res => {
          if (!cancelled && res) {
            const videoUrl = res.data?.data?.url;
            if (videoUrl && isYouTubeUrl(videoUrl)) {
              const extractedId = getYouTubeId(videoUrl);
              if (extractedId) {
                setVideoId(extractedId);
                setTokenError('');
              } else {
                setTokenError('Invalid YouTube URL format');
              }
            } else {
              setTokenError('Only YouTube videos are supported');
            }
          }
        })
        .catch((err) => {
          if (!cancelled) {
            const errMsg = err.response?.data?.error?.message || 'Failed to load video';
            setTokenError(errMsg);
          }
        });
    } else {
      setTokenError('Video not available');
    }

    return () => { cancelled = true; };
  }, [resource]);

  const embedSrc = videoId
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1&fs=0&controls=1&disablekb=0&iv_load_policy=3&cc_load_policy=0&enablejsapi=1&mute=${isMuted ? 1 : 0}`
    : null;

  return (
    <div
      className="fixed z-[100] flex items-center justify-center bg-black/80 p-2 sm:p-4"
      style={{
        inset: 0,
        overflow: 'hidden',
        backdropFilter: 'blur(6px)',
      }}
      onClick={handleClose}
    >
      <div
        ref={containerRef}
        className="flex flex-col w-full"
        style={isFullscreenView ? {
          width: '100vw',
          height: '100dvh',
          maxWidth: '100vw',
          background: '#000',
          borderRadius: 0,
          overflow: 'hidden',
        } : {
          maxWidth: '960px',
          width: '100%',
          background: '#fff',
          borderRadius: '16px',
          maxHeight: '92dvh',
          overflow: 'hidden',
          boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {!isFullscreenView && (
          <div className="flex items-center justify-between flex-shrink-0 px-3 sm:px-5 py-3 bg-white border-b border-slate-200">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#fef2f2' }}>
                <Youtube size={18} style={{ color: '#ef4444' }} />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold truncate" style={{ color: '#0f172a' }}>
                  {resource?.title || 'Video'}
                </p>
                <p className="text-[11px] sm:text-xs" style={{ color: '#64748b' }}>
                  by A5x
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0 ml-2">
              {embedSrc && (
                <>
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="p-2 rounded-lg transition text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                  </button>
                  <button
                    onClick={goFullscreenLandscape}
                    className="p-2 rounded-lg transition text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                    title="Fullscreen"
                  >
                    <Maximize size={17} />
                  </button>
                </>
              )}
              <button
                onClick={handleClose}
                className="p-2 rounded-lg transition text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close video"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}

        <div
          className="relative bg-black"
          style={isFullscreenView ? {
            width: '100vw',
            height: '100dvh',
            flex: '1 1 auto',
            overflow: 'hidden',
          } : {
            position: 'relative',
            width: '100%',
            aspectRatio: '16/9',
            flex: '0 0 auto',
            overflow: 'hidden',
          }}
        >
          {isFullscreenView && (
            <div style={{
              position: 'absolute',
              top: 12,
              right: 12,
              zIndex: 200,
              display: 'flex',
              gap: 8,
            }}>
              <button
                onClick={exitFullscreen}
                style={{
                  background: 'rgba(0,0,0,0.6)',
                  border: 'none',
                  borderRadius: '50%',
                  width: 36,
                  height: 36,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#fff',
                }}
                title="Exit fullscreen"
              >
                <Minimize size={18} />
              </button>
              <button
                onClick={handleClose}
                style={{
                  background: 'rgba(0,0,0,0.6)',
                  border: 'none',
                  borderRadius: '50%',
                  width: 36,
                  height: 36,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#fff',
                }}
                aria-label="Close video"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {tokenError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <Youtube size={48} style={{ color: '#ef4444', opacity: 0.5 }} />
              <p className="text-white/70 text-sm text-center px-4">{tokenError}</p>
            </div>
          ) : !embedSrc ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <Loader2 size={40} className="animate-spin" style={{ color: '#ef4444' }} />
              <p className="text-white/50 text-xs">Loading video...</p>
            </div>
          ) : (
            <iframe
              id="youtube-player"
              src={embedSrc}
              className="absolute inset-0 w-full h-full"
              style={{
                border: 'none',
                zIndex: 1,
              }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              title={resource.title}
            />
          )}
        </div>

        {resource?.description && !isFullscreenView && (
          <div className="px-4 sm:px-5 py-3 sm:py-4 flex-shrink-0 border-t border-slate-200 bg-white overflow-y-auto max-h-36">
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: '#475569' }}>{resource.description}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   GEOMETRY HELPERS - Catmull-Rom & Path Generation
========================================================= */

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;

  const v0 = (p2 - p0) * 0.5;
  const v1 = (p3 - p1) * 0.5;

  return (2 * p1 - 2 * p2 + v0 + v1) * t3 +
         (-3 * p1 + 3 * p2 - 2 * v0 - v1) * t2 +
         v0 * t +
         p1;
}

function sampleCatmullRomPath(points, samplesPerSegment = 14) {
  if (points.length < 2) return points;

  const extended = [points[0], ...points, points[points.length - 1]];
  const sampled = [];

  for (let i = 1; i < extended.length - 2; i++) {
    const p0 = extended[i - 1];
    const p1 = extended[i];
    const p2 = extended[i + 1];
    const p3 = extended[i + 2];

    for (let t = 0; t < samplesPerSegment; t++) {
      const u = t / samplesPerSegment;
      const x = catmullRom(p0[0], p1[0], p2[0], p3[0], u);
      const y = catmullRom(p0[1], p1[1], p2[1], p3[1], u);
      sampled.push([x, y]);
    }
  }

  sampled.push(points[points.length - 1]);
  return sampled;
}

function pathDataFromPoints(points) {
  if (!points || points.length === 0) return '';
  return 'M' + points.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L');
}

function distanceToPath(path, x, y) {
  let minDist = Infinity;
  for (const p of path) {
    const dist = Math.hypot(p[0] - x, p[1] - y);
    if (dist < minDist) minDist = dist;
  }
  return minDist;
}

function lcg(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/* =========================================================
   SVG DEFS - Gradients and Filters
========================================================= */

function SVGDefs() {
  return (
    <defs>
      <linearGradient id="rockGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#b59b7e" />
        <stop offset="0.6" stopColor="#8b7560" />
        <stop offset="1" stopColor="#6f5b4c" />
      </linearGradient>
      <linearGradient id="grassGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8fd462" />
        <stop offset="1" stopColor="#4fae4a" />
      </linearGradient>
      <linearGradient id="waterGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bfe9ff" />
        <stop offset="1" stopColor="#7cc8f5" />
      </linearGradient>
      <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a78bfa" />
        <stop offset="1" stopColor="#6d28d9" />
      </linearGradient>
      <radialGradient id="portalGradient" cx="50%" cy="50%">
        <stop offset="0%" stopColor="rgba(165,243,252,0.95)" />
        <stop offset="45%" stopColor="rgba(167,139,250,0.7)" />
        <stop offset="70%" stopColor="rgba(167,139,250,0)" />
      </radialGradient>

      <radialGradient id="nodeDoneGrad" cx="35%" cy="28%">
        <stop offset="0%" stopColor="#86efac" />
        <stop offset="100%" stopColor="#16a34a" />
      </radialGradient>
      <radialGradient id="nodeCurrentGrad" cx="35%" cy="28%">
        <stop offset="0%" stopColor="#c4b5fd" />
        <stop offset="100%" stopColor="#6d28d9" />
      </radialGradient>
      <radialGradient id="nodeUnlockedGrad" cx="35%" cy="28%">
        <stop offset="0%" stopColor="#93c5fd" />
        <stop offset="100%" stopColor="#2563eb" />
      </radialGradient>
      <radialGradient id="nodeLockedGrad" cx="35%" cy="28%">
        <stop offset="0%" stopColor="#d1d5db" />
        <stop offset="100%" stopColor="#6b7280" />
      </radialGradient>
      <radialGradient id="nodeQuizGrad" cx="35%" cy="28%">
        <stop offset="0%" stopColor="#fde68a" />
        <stop offset="100%" stopColor="#f59e0b" />
      </radialGradient>
      <radialGradient id="nodeRewardGrad" cx="35%" cy="28%">
        <stop offset="0%" stopColor="#fbcfe8" />
        <stop offset="100%" stopColor="#ec4899" />
      </radialGradient>

      <filter id="blur14">
        <feGaussianBlur stdDeviation="14" />
      </filter>
      <filter id="blur6">
        <feGaussianBlur stdDeviation="6" />
      </filter>
      <filter id="glow">
        <feGaussianBlur stdDeviation="2.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

/* =========================================================
   DECORATIVE ELEMENTS - Mountains, Clouds, Trees, Islands
========================================================= */

function Mountain({ x, y, width, height, color, hasSnow }) {
  const peak = { x: x + width * 0.5, y: y - height };

  return (
    <g>
      <polygon
        points={`${x},${y} ${peak.x},${peak.y} ${x + width},${y}`}
        fill={color}
      />
      {hasSnow && (
        <polygon
          points={`
            ${peak.x},${peak.y}
            ${peak.x - width * 0.13},${y - height * 0.72}
            ${peak.x - width * 0.04},${y - height * 0.78}
            ${peak.x + width * 0.02},${y - height * 0.70}
            ${peak.x + width * 0.13},${y - height * 0.74}
          `}
          fill="#fff"
          opacity="0.95"
        />
      )}
    </g>
  );
}

function MountainRange({ width, baseY }) {
  return (
    <g opacity="0.75">
      <Mountain x={-60} y={baseY} width={420} height={250} color="#aebdf0" hasSnow />
      <Mountain x={240} y={baseY} width={360} height={170} color="#bccaf6" hasSnow />
      <Mountain x={width * 0.54} y={baseY} width={440} height={260} color="#a9b8ee" hasSnow />
      <Mountain x={width * 0.8} y={baseY} width={420} height={190} color="#bccaf6" hasSnow />
      <Mountain x={width * 0.36} y={baseY} width={300} height={130} color="#c8d4f8" hasSnow={false} />
    </g>
  );
}

function Cloud({ x, y, scale = 1, opacity = 0.95 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity} filter="url(#blur6)">
      <ellipse cx="0" cy="0" rx="120" ry="36" fill="#fff" />
      <ellipse cx="-70" cy="10" rx="80" ry="30" fill="#fff" />
      <ellipse cx="70" cy="12" rx="90" ry="32" fill="#fff" />
      <ellipse cx="10" cy="-22" rx="70" ry="30" fill="#fff" />
    </g>
  );
}

function CloudLayer({ width, bottom }) {
  return (
    <g>
      <Cloud x={60} y={bottom - 20} scale={1.2} />
      <Cloud x={width * 0.3} y={bottom + 30} scale={1.4} />
      <Cloud x={width * 0.62} y={bottom + 10} scale={1.3} />
      <Cloud x={width - 80} y={bottom - 10} scale={1.2} />
      <Cloud x={30} y={bottom * 0.55} scale={0.8} opacity={0.9} />
      <Cloud x={width - 30} y={bottom * 0.4} scale={0.7} opacity={0.9} />
    </g>
  );
}

function Tree({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="16" rx="20" ry="5" fill="rgba(20,60,30,0.25)" />
      <rect x="-3.5" y="2" width="7" height="14" rx="2" fill="#7c4a2d" />
      <polygon points="0,-12 30,20 -30,20" fill="#2b8f55" transform="translate(0,-4)" />
      <polygon points="0,-34 25,2 -25,2" fill="#35a862" />
      <polygon points="0,-54 19,-20 -19,-20" fill="#43c277" />
    </g>
  );
}

function FloatingIsland({ cx, cy, width, height, hasWaterfall, trees = [], children }) {
  return (
    <g>
      <ellipse
        cx={cx}
        cy={cy + height * 0.95}
        rx={width * 0.42}
        ry={height * 0.12}
        fill="rgba(80,60,140,0.18)"
        opacity="0.85"
      />

      <path
        d={`
          M${cx - width / 2} ${cy}
          Q${cx - width * 0.42} ${cy + height * 0.62} ${cx - width * 0.08} ${cy + height * 0.82}
          Q${cx} ${cy + height * 1.02} ${cx + width * 0.1} ${cy + height * 0.84}
          Q${cx + width * 0.42} ${cy + height * 0.6} ${cx + width / 2} ${cy}
          Z
        `}
        fill="url(#rockGradient)"
      />

      <path
        d={`
          M${cx - width * 0.3} ${cy + height * 0.3}
          l${width * 0.05} ${height * 0.3}
          M${cx + width * 0.2} ${cy + height * 0.25}
          l${-width * 0.04} ${height * 0.32}
        `}
        stroke="rgba(70,50,40,0.25)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />

      {hasWaterfall && (
        <>
          <rect
            x={cx - width * 0.36}
            y={cy + height * 0.1}
            width={width * 0.07}
            height={height * 0.9}
            rx={width * 0.03}
            fill="url(#waterGradient)"
            opacity="0.92"
          />
          <ellipse
            cx={cx - width * 0.325}
            cy={cy + height * 1.02}
            rx={width * 0.1}
            ry={height * 0.05}
            fill="#fff"
            opacity="0.7"
          />
        </>
      )}

      <ellipse
        cx={cx}
        cy={cy}
        rx={width / 2}
        ry={height * 0.24}
        fill="url(#grassGradient)"
      />
      <ellipse
        cx={cx}
        cy={cy - height * 0.03}
        rx={width * 0.44}
        ry={height * 0.17}
        fill="#9be070"
        opacity="0.75"
      />

      {trees.map((t, i) => (
        <Tree
          key={i}
          x={cx + t[0] * width / 2}
          y={cy + t[1] * height * 0.2}
          scale={t[2]}
        />
      ))}

      {children}
    </g>
  );
}

/* =========================================================
   WORLD SCENE - Land Ribbon, Road, Trees
========================================================= */

function WorldScene({ height, pathPoints, currentNodeIndex, moduleId }) {
  const sampledPath = useMemo(() => sampleCatmullRomPath(pathPoints, 14), [pathPoints]);
  const pathString = useMemo(() => pathDataFromPoints(sampledPath), [sampledPath]);

  const landW = 310;
  const roadW = 78;
  const seed = parseInt(moduleId?.slice(-4), 16) || 5;

  const trees = useMemo(() => {
    const rng = lcg(seed);
    const treeList = [];
    const treeCount = Math.floor((height / 844) * 34);
    const avoidZones = [[930, 500, 130]];

    for (let i = 0; i < treeCount; i++) {
      const segIdx = Math.floor(rng() * Math.max(1, sampledPath.length - 4)) + 2;
      const point = sampledPath[Math.min(segIdx, sampledPath.length - 1)];
      if (!point) continue;
      const side = rng() < 0.5 ? -1 : 1;
      const offset = roadW * 0.9 + rng() * (landW * 0.42);
      const x = point[0] + side * offset;
      const y = point[1] + (rng() - 0.5) * 30;

      if (distanceToPath(sampledPath, x, y) < roadW * 0.85) continue;
      if (avoidZones.some(z => Math.hypot(z[0] - x, z[1] - y) < z[2])) continue;

      treeList.push({ x, y, scale: (0.75 + rng() * 0.5) * 1.15 });
    }

    return treeList.sort((a, b) => a.y - b.y);
  }, [sampledPath, roadW, landW, seed, height]);

  const flowers = useMemo(() => {
    const rng = lcg(seed + 101);
    const flowerList = [];
    const treeCount = Math.floor((height / 844) * 34);
    for (let i = 0; i < treeCount * 2; i++) {
      const segIdx = Math.floor(rng() * Math.max(1, sampledPath.length - 2));
      const point = sampledPath[segIdx];
      if (!point) continue;
      const side = rng() < 0.5 ? -1 : 1;
      const x = point[0] + side * (roadW + rng() * landW * 0.4);
      const y = point[1] + (rng() - 0.5) * 40;

      if (distanceToPath(sampledPath, x, y) < roadW * 0.8) continue;

      flowerList.push({
        x,
        y,
        r: 2 + rng() * 2.2,
        color: rng() < 0.5 ? '#f9a8d4' : '#fff'
      });
    }
    return flowerList;
  }, [sampledPath, roadW, landW, seed, height]);

  const progressPathIndex = Math.max(0, (currentNodeIndex + 1) * 14);
  const progressPath = sampledPath.slice(0, progressPathIndex + 1);
  const progressPathString = pathDataFromPoints(progressPath);

  return (
    <g className="world-scene">
      <path
        d={pathString}
        transform={`translate(0,${landW * 0.32})`}
        stroke="rgba(100,80,200,0.35)"
        strokeWidth={landW * 0.85}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#blur14)"
      />

      <path
        d={pathString}
        transform={`translate(0,${landW * 0.14})`}
        stroke="#6f5b4c"
        strokeWidth={landW}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={pathString}
        transform={`translate(0,${landW * 0.08})`}
        stroke="#9b8268"
        strokeWidth={landW}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d={pathString}
        stroke="#58b84e"
        strokeWidth={landW}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={pathString}
        stroke="#86d364"
        strokeWidth={landW * 0.88}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {flowers.map((f, i) => (
        <circle key={`f${i}`} cx={f.x} cy={f.y} r={f.r} fill={f.color} />
      ))}

      <path
        d={pathString}
        stroke="#c9a877"
        strokeWidth={roadW + 12}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d={pathString}
        stroke="#f6e7cc"
        strokeWidth={roadW}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d={pathString}
        stroke="#8b5cf6"
        strokeWidth={roadW * 0.1}
        strokeDasharray={`1 ${roadW * 0.28}`}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
      />

      {progressPath.length > 1 && (
        <path
          d={progressPathString}
          stroke="#22c55e"
          strokeWidth={roadW * 0.12}
          strokeDasharray={`1 ${roadW * 0.22}`}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {trees.map((t, i) => (
        <Tree key={`t${i}`} x={t.x} y={t.y} scale={t.scale} />
      ))}
    </g>
  );
}

/* =========================================================
   LECTURE NODE COMPONENT
========================================================= */

function LectureNode({ lecture, index, position, status, onClick }) {
  const nodeStyles = {
    done: {
      size: 74,
      fill: 'url(#nodeDoneGrad)',
      lipColor: '#166534',
      iconSize: 36,
      icon: <Check size={36} strokeWidth={3} className="text-white" />,
    },
    current: {
      size: 104,
      fill: 'url(#nodeCurrentGrad)',
      lipColor: '#4c1d95',
      iconSize: 44,
      icon: <Play size={44} fill="white" className="text-white" />,
      pulse: true
    },
    unlocked: {
      size: 80,
      fill: 'url(#nodeUnlockedGrad)',
      lipColor: '#1d4ed8',
      iconSize: 36,
      icon: <Play size={36} fill="white" className="text-white" />,
    },
    locked: {
      size: 70,
      fill: 'url(#nodeLockedGrad)',
      lipColor: '#374151',
      iconSize: 32,
      icon: <Lock size={32} className="text-white" />,
    },
    quiz: {
      size: 80,
      fill: 'url(#nodeQuizGrad)',
      lipColor: '#b45309',
      iconSize: 40,
      icon: <Star size={40} fill="white" className="text-white" />,
    },
    reward: {
      size: 84,
      fill: 'url(#nodeRewardGrad)',
      lipColor: '#9d174d',
      iconSize: 44,
      icon: <Gift size={44} className="text-white" />,
    }
  };

  const style = nodeStyles[status] || nodeStyles.locked;
  const [x, y] = position;
  const radius = style.size / 2;
  const halfIcon = style.iconSize / 2;

  return (
    <g data-lecture-id={lecture?._id} data-node-index={index}>
      {status === 'current' && (
        <ellipse
          cx={x}
          cy={y + 28}
          rx="85"
          ry="23"
          fill="url(#portalGradient)"
          opacity="0.95"
        />
      )}

      <motion.g
        initial={{ opacity: 0, scale: 0.3 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: Math.min(index * 0.1, 0.8), type: 'spring', stiffness: 200, damping: 15 }}
        style={{ cursor: status !== 'locked' ? 'pointer' : 'not-allowed', touchAction: 'manipulation' }}
        onClick={() => onClick && onClick(lecture, status === 'locked')}
      >
        <ellipse
          cx={x}
          cy={y + radius + 10}
          rx={radius * 0.85}
          ry={10}
          fill="rgba(15, 23, 42, 0.22)"
          style={{ pointerEvents: 'none' }}
        />

        <circle
          cx={x}
          cy={y + 7}
          r={radius}
          fill={style.lipColor}
          style={{ pointerEvents: 'none' }}
        />

        <circle
          cx={x}
          cy={y}
          r={radius}
          fill={style.fill}
          stroke="#ffffff"
          strokeWidth={5}
          style={{ pointerEvents: 'all' }}
        />

        <g transform={`translate(${x - halfIcon}, ${y - halfIcon})`} style={{ pointerEvents: 'none' }}>
          {style.icon}
        </g>

        {style.pulse && (
          <motion.circle
            cx={x}
            cy={y}
            fill="none"
            stroke="rgba(139,92,246,0.6)"
            strokeWidth="4"
            initial={{ r: radius, opacity: 0.65 }}
            animate={{ r: radius * 1.45, opacity: 0 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
            style={{ pointerEvents: 'none' }}
          />
        )}

        {status === 'done' && (
          <>
            {[0, 1, 2].map((i) => (
              <motion.circle
                key={`sparkle-${i}`}
                cx={x + (i - 1) * 25}
                cy={y - 40}
                r="3"
                fill="#fbbf24"
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                  y: [0, -15, -30]
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.3 + index * 0.15,
                  ease: 'easeOut'
                }}
              />
            ))}
          </>
        )}
      </motion.g>
    </g>
  );
}

/* =========================================================
   NODE LABEL
========================================================= */

function NodeLabel({ text, position, status, index, isMobile }) {
  const [x, y] = position;
  const offsetY = status === 'current' ? 74 : (status === 'quiz' || status === 'reward' || status === 'unlocked') ? 62 : 56;
  const isCurrentOrDone = status === 'current' || status === 'done';

  const labelWidth = isMobile ? 210 : 220;
  const fontSize = isMobile ? '13.5px' : '13px';
  const padding = isMobile ? '9px 14px' : '10px 16px';

  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: Math.min(index * 0.1 + 0.15, 0.9) }}
    >
      <foreignObject
        x={x - labelWidth / 2}
        y={y + offsetY}
        width={labelWidth}
        height="112"
      >
        <div
          className="flex items-center justify-center"
          style={{
            background: 'rgba(255,255,255,0.98)',
            borderRadius: '16px',
            padding: padding,
            boxShadow: '0 4px 0 rgba(109,40,217,0.18), 0 8px 16px rgba(76,29,149,0.16)',
            fontSize: fontSize,
            fontWeight: 600,
            color: isCurrentOrDone ? '#6d28d9' : '#64748b',
            fontFamily: 'Poppins, sans-serif',
            textAlign: 'center',
            border: '3px solid rgba(255,255,255,0.9)',
            outline: status === 'current' ? '3px solid #a78bfa' : 'none',
            outlineOffset: '-3px',
            lineHeight: '1.4',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            wordBreak: 'break-word',
            minHeight: '46px'
          }}
        >
          {text}
        </div>
      </foreignObject>
    </motion.g>
  );
}

/* =========================================================
   START CHIP
========================================================= */

function StartChip({ position }) {
  const [x, y] = position;

  return (
    <motion.g
      initial={{ opacity: 0, y: -10 }}
      animate={{
        opacity: 1,
        y: [0, -6, 0],
      }}
      transition={{
        opacity: { duration: 0.3 },
        y: { duration: 1.3, repeat: Infinity, ease: 'easeInOut' }
      }}
    >
      <foreignObject
        x={x - 62}
        y={y - 104}
        width="124"
        height="52"
      >
        <div
          className="flex items-center justify-center font-bold text-white tracking-wider"
          style={{
            background: 'linear-gradient(180deg, #8b5cf6, #6d28d9)',
            fontSize: '23px',
            letterSpacing: '0.04em',
            padding: '4px 20px',
            borderRadius: '18px',
            border: '4px solid #fff',
            boxShadow: '0 5px 0 #4c1d95, 0 10px 18px rgba(76,29,149,0.3)',
            fontFamily: 'Poppins, sans-serif'
          }}
        >
          START
        </div>
      </foreignObject>
    </motion.g>
  );
}

/* =========================================================
   MASCOTS & HUD COMPONENTS
========================================================= */

function A5XMascot({ x, y, scale = 1 }) {
  const size = 240 * scale;

  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{
        opacity: 1,
        scale: 1,
        y: [0, -18, 0]
      }}
      transition={{
        opacity: { duration: 0.5, delay: 0.8 },
        scale: { duration: 0.5, delay: 0.8, type: 'spring', stiffness: 200 },
        y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 1.3 }
      }}
    >
      <ellipse
        cx={x}
        cy={y + size * 0.5}
        rx={size * 0.35}
        ry={size * 0.08}
        fill="rgba(100,80,200,0.25)"
      />
      <image
        href="/a5x-mascot.png"
        x={x - size / 2}
        y={y - size / 2}
        width={size}
        height={size}
        style={{
          filter: 'drop-shadow(0 5px 14px rgba(99, 102, 241, 0.4))'
        }}
      />
    </motion.g>
  );
}

function A5XMascotLeft({ x, y, scale = 1 }) {
  const size = 240 * scale;

  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{
        opacity: 1,
        scale: 1,
        y: [0, -18, 0]
      }}
      transition={{
        opacity: { duration: 0.5, delay: 1 },
        scale: { duration: 0.5, delay: 1, type: 'spring', stiffness: 200 },
        y: { duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }
      }}
    >
      <ellipse
        cx={x}
        cy={y + size * 0.5}
        rx={size * 0.35}
        ry={size * 0.08}
        fill="rgba(100,80,200,0.25)"
      />
      <image
        href="/mascot-left%20side.png"
        x={x - size / 2}
        y={y - size / 2}
        width={size}
        height={size}
        style={{
          filter: 'drop-shadow(0 5px 14px rgba(99, 102, 241, 0.4))'
        }}
      />
    </motion.g>
  );
}

function HUDPill({ icon, value, label, color = 'orange', compact = false }) {
  const colors = {
    orange: {
      bg: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
      shadow: '0 4px 0 #d97706',
      iconBg: '#fff',
      iconColor: '#f59e0b'
    },
    red: {
      bg: 'linear-gradient(135deg, #f87171, #ef4444)',
      shadow: '0 4px 0 #dc2626',
      iconBg: '#fff',
      iconColor: '#ef4444'
    }
  };

  const style = colors[color];

  if (compact) {
    return (
      <div
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-white font-poppins"
        style={{
          background: style.bg,
          boxShadow: '0 3px 0 rgba(0,0,0,0.18)',
          border: '2px solid rgba(255,255,255,0.45)'
        }}
      >
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: style.iconBg }}
        >
          <span style={{ color: style.iconColor }}>{icon}</span>
        </div>
        <div className="flex items-baseline gap-1 leading-none">
          <span className="text-sm font-bold">{value}</span>
          <span className="text-[10px] font-semibold opacity-90">{label}</span>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-white font-poppins"
      style={{
        background: style.bg,
        boxShadow: style.shadow,
        border: '3px solid rgba(255,255,255,0.4)'
      }}
    >
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center"
        style={{ background: style.iconBg }}
      >
        <span style={{ color: style.iconColor }}>
          {icon}
        </span>
      </div>
      <div className="flex flex-col leading-tight">
        <div className="text-xl font-bold tracking-tight">{value}</div>
        <div className="text-xs font-semibold opacity-90">{label}</div>
      </div>
    </motion.div>
  );
}

function LeaderboardCard({ users, currentUserId, userRank, fullWidth = false, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 220, damping: 22 }}
      className={`bg-white rounded-3xl shadow-xl overflow-hidden font-poppins ${fullWidth ? 'w-full' : ''}`}
      style={{
        width: fullWidth ? '100%' : '280px',
        border: '3px solid rgba(139,92,246,0.2)'
      }}
    >
      <div
        className="px-5 py-3.5 text-white font-bold text-lg flex items-center justify-between gap-2"
        style={{
          background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)'
        }}
      >
        <div className="flex items-center gap-2">
          <Trophy size={22} />
          <span>Leaderboard</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            aria-label="Close leaderboard"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="p-4 space-y-2">
        {users.length === 0 ? (
          <div className="text-center py-6 text-gray-500 text-sm">
            No rankings yet
          </div>
        ) : (
          <>
            {users.map((u, idx) => (
              <div
                key={u._id || idx}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                  u._id === currentUserId
                    ? 'bg-purple-100 border-2 border-purple-300'
                    : 'bg-gray-50'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                    idx === 0 ? 'bg-yellow-400 text-yellow-900' :
                    idx === 1 ? 'bg-gray-300 text-gray-700' :
                    idx === 2 ? 'bg-orange-400 text-orange-900' :
                    'bg-gray-200 text-gray-600'
                  }`}
                >
                  {idx + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-gray-900 truncate">
                    {u.name || u.username || 'User'}
                  </div>
                  <div className="text-xs text-gray-500 flex items-center gap-1">
                    <Zap size={12} className="text-yellow-500" />
                    {u.xp || 0} XP
                  </div>
                </div>
              </div>
            ))}

            {userRank && userRank > 5 && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="text-xs text-gray-600 text-center font-medium">
                  Your rank: #{userRank}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}

/* =========================================================
   LECTURE DETAILS SHEET (Bottom Sheet on Mobile, Modal on sm+)
========================================================= */

function LectureDetailsSheet({ lecture, isOpen, onClose, onNavigate, isLocked }) {
  if (!isOpen || !lecture) return null;

  const isCompleted = lecture.progress?.isCompleted || false;
  const watchedPercent = lecture.progress?.watchedPercentage || 0;
  const showQuizButton = isCompleted;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-40"
            style={{ backdropFilter: 'blur(4px)' }}
          />

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={(e) => e.target === e.currentTarget && onClose()}
          >
            <div className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-lg max-h-[88dvh] overflow-hidden flex flex-col relative">
              <button
                onClick={onClose}
                className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors z-10"
                aria-label="Close"
              >
                <X size={20} className="text-gray-600" />
              </button>

              <div className="flex justify-center pt-3 pb-1 flex-shrink-0 sm:hidden">
                <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
              </div>

              <div className="flex-1 overflow-y-auto px-5 sm:px-6 pb-6 pt-4 sm:pt-12">
                {isLocked ? (
                  <div className="text-center py-6 sm:py-8">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                      <Lock size={34} className="text-gray-400" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 font-poppins">
                      Lecture Locked
                    </h3>
                    <p className="text-sm sm:text-base text-gray-600 mb-6 font-poppins">
                      Complete the previous lecture to unlock this one.
                    </p>
                    <button
                      onClick={onClose}
                      className="w-full sm:w-auto px-6 py-3 bg-purple-600 text-white font-semibold rounded-xl hover:bg-purple-700 transition-colors font-poppins"
                    >
                      Got it
                    </button>
                  </div>
                ) : (
                  <>
                    {isCompleted && (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-xs sm:text-sm font-semibold mb-3 sm:mb-4">
                        <Check size={16} />
                        <span>Completed</span>
                      </div>
                    )}
                    {!isCompleted && watchedPercent > 0 && (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full text-xs sm:text-sm font-semibold mb-3 sm:mb-4">
                        <Play size={16} />
                        <span>In Progress ({Math.round(watchedPercent)}%)</span>
                      </div>
                    )}

                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2.5 sm:mb-3 pr-10 font-poppins">
                      {normalizeTitle(lecture.title)}
                    </h2>

                    {lecture.description && (
                      <p className="text-sm sm:text-base text-gray-600 mb-5 sm:mb-6 leading-relaxed font-poppins">
                        {lecture.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 mb-5 sm:mb-6 text-xs sm:text-sm text-gray-600">
                      {formatDuration(lecture.duration) && (
                        <div className="flex items-center gap-1.5">
                          <Book size={16} />
                          <span>{formatDuration(lecture.duration)}</span>
                        </div>
                      )}
                      {lecture.xpReward && (
                        <div className="flex items-center gap-1.5">
                          <Zap size={16} className="text-yellow-500" />
                          <span>{lecture.xpReward} XP</span>
                        </div>
                      )}
                    </div>

                    {!isCompleted && watchedPercent > 0 && (
                      <div className="mb-5 sm:mb-6">
                        <div className="flex justify-between text-xs sm:text-sm text-gray-600 mb-2">
                          <span>Your Progress</span>
                          <span>{Math.round(watchedPercent)}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${watchedPercent}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                            className="h-full bg-gradient-to-r from-purple-500 to-purple-600"
                          />
                        </div>
                      </div>
                    )}

                    <div className="space-y-3 mt-4">
                      <button
                        onClick={() => onNavigate(lecture, 'video')}
                        className="w-full min-h-[50px] py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-bold rounded-2xl hover:from-purple-700 hover:to-purple-800 transition-all shadow-lg shadow-purple-500/30 flex items-center justify-center gap-2 font-poppins text-sm sm:text-base"
                      >
                        <Play size={20} fill="white" />
                        <span>{isCompleted ? 'Watch Again' : watchedPercent > 0 ? 'Continue' : 'Start Lecture'}</span>
                      </button>

                      {showQuizButton && (
                        <button
                          onClick={() => onNavigate(lecture, 'quiz')}
                          className="w-full min-h-[50px] py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-bold rounded-2xl hover:from-yellow-600 hover:to-yellow-700 transition-all shadow-lg shadow-yellow-500/30 flex items-center justify-center gap-2 font-poppins text-sm sm:text-base"
                        >
                          <Star size={20} fill="white" />
                          <span>Take Quiz</span>
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function LearningMap() {
  const { courseId, lectureId, moduleId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { isMobile, isTablet } = useViewport();

  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [allLectures, setAllLectures] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [userRank, setUserRank] = useState(null);
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [showLectureSheet, setShowLectureSheet] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [videoLecture, setVideoLecture] = useState(null);
  const [showMobileLeaderboard, setShowMobileLeaderboard] = useState(false);

  useEffect(() => {
    if (!courseId) return;

    const fetchCourse = async () => {
      try {
        setLoading(true);

        const courseRes = await courseAPI.getById(courseId);
        const courseData = courseRes.data?.data?.course;
        setCourse(courseData);

        if (!courseData?.modules) return;

        const modulesWithLectures = await Promise.all(
          courseData.modules.map(async (module) => {
            const lecturesRes = await courseAPI.getModuleLectures(module._id);
            const moduleData = lecturesRes.data?.data?.module;
            return {
              ...module,
              lectures: moduleData?.resources || []
            };
          })
        );

        setModules(modulesWithLectures);

        if (moduleId) {
          const module = modulesWithLectures.find(m => m._id === moduleId);
          if (module) {
            setSelectedModule(module);
            const flatLectures = module.lectures.map(l => ({ ...l, moduleId: module._id }));
            setAllLectures(flatLectures);
          }
        }
      } catch (error) {
        console.error('Failed to load course:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId, moduleId]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const [lbRes, meRes] = await Promise.all([
          rewardsAPI.getLeaderboard(),
          rewardsAPI.getMe().catch(() => null)
        ]);

        const lbData = lbRes.data?.data?.leaderboard || [];
        setLeaderboard(lbData.slice(0, 5));

        if (meRes?.data?.data) {
          setUserRank(meRes.data.data.rank);
        }
      } catch (error) {
        console.error('Failed to load leaderboard:', error);
      }
    };

    if (user) {
      fetchLeaderboard();
    }
  }, [user]);

  useEffect(() => {
    if (lectureId && allLectures.length > 0 && !showVideoPlayer) {
      const lecture = allLectures.find(l => l._id === lectureId);
      if (lecture) {
        setVideoLecture(lecture);
        setShowVideoPlayer(true);
      }
    }
  }, [lectureId, allLectures, showVideoPlayer]);

  const handleCloseVideoPlayer = () => {
    setShowVideoPlayer(false);
    setVideoLecture(null);
    navigate(`/resources/course/${courseId}/map`, { replace: true });
  };

  const handleProgressUpdate = (updatedLectureId, progress) => {
    setAllLectures(prev =>
      prev.map(l =>
        l._id === updatedLectureId
          ? { ...l, progress }
          : l
      )
    );
  };

  const handleSelectModule = (module) => {
    setSelectedModule(module);
    const flatLectures = module.lectures.map(l => ({ ...l, moduleId: module._id }));
    setAllLectures(flatLectures);
    navigate(`/resources/course/${courseId}/map?module=${module._id}`, { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white flex items-center justify-center pt-20">
        <Loader2 size={48} className="text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white flex items-center justify-center pt-20 px-4">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Course not found</p>
          <button
            onClick={() => navigate('/resources')}
            className="text-indigo-600 hover:text-indigo-700 font-bold"
          >
            ← Back to courses
          </button>
        </div>
      </div>
    );
  }

  if (!selectedModule) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white pt-16 sm:pt-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <button
            onClick={() => navigate('/resources')}
            className="mb-5 sm:mb-6 flex items-center gap-2 text-gray-700 hover:text-gray-900 font-semibold text-sm sm:text-base"
          >
            <ArrowLeft size={20} />
            Back to Courses
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8">{course.title}</h1>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((module, idx) => (
              <button
                key={module._id}
                onClick={() => handleSelectModule(module)}
                className="bg-white rounded-2xl p-5 sm:p-6 shadow-md hover:shadow-lg transition-all text-left border border-purple-100 hover:border-purple-200"
              >
                <div className="text-xs sm:text-sm text-purple-600 font-semibold mb-1.5">Unit {idx + 1}</div>
                <div className="font-bold text-base sm:text-lg text-gray-900 mb-2">{module.title}</div>
                <div className="text-xs sm:text-sm text-gray-600">{module.lectures?.length || 0} lectures</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const generateNodePositions = (count) => {
    const basePositions = [
      [490, 140],
      [670, 224],
      [500, 312],
      [700, 414],
      [500, 520],
      [385, 640],
      [612, 722],
      [420, 820],
      [680, 900],
    ];

    if (count > basePositions.length) {
      const additional = count - basePositions.length;
      for (let i = 0; i < additional; i++) {
        const idx = basePositions.length + i;
        const x = idx % 2 === 0 ? 420 : 680;
        const y = 995 + (i * 105);
        basePositions.push([x, y]);
      }
    }

    return basePositions.slice(0, count);
  };

  const nodePositions = generateNodePositions(allLectures.length);
  const testPathPoints = [[430, 56], ...nodePositions];

  const lastNodeY = nodePositions.length > 0 ? nodePositions[nodePositions.length - 1][1] : 800;
  const viewBoxHeight = Math.max(1020, lastNodeY + 230);

  const svgViewBox = isMobile
    ? `245 0 600 ${viewBoxHeight}`
    : isTablet
      ? `140 0 920 ${viewBoxHeight}`
      : `0 0 1200 ${viewBoxHeight}`;

  const currentIndex = allLectures.findIndex(l => !l.progress?.isCompleted);
  const currentNodeIndex = currentIndex === -1 ? Math.max(0, allLectures.length - 1) : currentIndex;

  const nodes = allLectures.map((lecture, idx) => {
    let status = 'locked';

    if (lecture.progress?.isCompleted) {
      status = 'done';
    } else if (idx === currentNodeIndex) {
      status = 'current';
    } else if (idx < currentNodeIndex) {
      status = 'done';
    } else {
      const prevLecture = idx > 0 ? allLectures[idx - 1] : null;
      if (!prevLecture || (prevLecture.progress?.isCompleted && prevLecture.progress?.watchedPercentage >= 80)) {
        status = 'unlocked';
      }
    }

    return {
      lecture,
      index: idx,
      position: nodePositions[idx] || [600, 140 + idx * 95],
      status,
      label: `${selectedModule?.order || 1}.${idx + 1} ${lecture.title}`
    };
  });

  const handleLectureClick = (lecture) => {
    setSelectedLecture(lecture);
    setShowLectureSheet(true);
  };

  const handleNavigateToLecture = (lecture, type) => {
    setShowLectureSheet(false);
    if (type === 'video') {
      navigate(`/resources/course/${courseId}/lecture/${lecture._id}/player`);
    } else if (type === 'quiz') {
      setShowQuizModal(true);
    }
  };

  return (
    <>
      <SEO title={`${course?.title || 'Course'} - Island World Map`} />

      <div
        className="min-h-screen pt-14 sm:pt-16 md:pt-20 overflow-x-hidden flex flex-col"
        style={{
          background: 'linear-gradient(180deg, #86c5ff 0%, #b4d4ff 34%, #d3cdff 68%, #eadffd 100%)',
        }}
      >
        {/* Banner Header */}
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-4 md:px-7 pt-2 sm:pt-3 md:pt-5 pb-2 relative z-20">
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
            <button
              onClick={() => {
                setSelectedModule(null);
                navigate(`/resources/course/${courseId}/map`, { replace: true });
              }}
              className="w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-xl bg-white flex items-center justify-center shadow-lg hover:shadow-xl transition-all hover:scale-105 flex-shrink-0"
              style={{
                boxShadow: '0 2px 10px rgba(99, 102, 241, 0.25)'
              }}
              aria-label="Back to units"
            >
              <ArrowLeft size={18} className="sm:w-5 sm:h-5 md:w-[22px] md:h-[22px]" strokeWidth={2.5} style={{ color: '#6366f1' }} />
            </button>

            <div
              className="min-h-[50px] sm:h-14 md:h-[68px] rounded-xl md:rounded-2xl px-3.5 sm:px-5 md:px-8 py-2 flex flex-col justify-center text-white flex-1 min-w-0 relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #6366f1 0%, #818cf8 50%, #a5b4fc 100%)',
                boxShadow: '0 4px 16px rgba(99, 102, 241, 0.35), inset 0 1px 0 rgba(255,255,255,0.25)'
              }}
            >
              <div
                className="absolute inset-0 opacity-[0.12]"
                style={{
                  background: 'radial-gradient(circle at 25% 50%, white, transparent 65%)'
                }}
              />
              <div className="relative z-10">
                <div className="text-[10px] md:text-xs font-bold tracking-widest opacity-95 truncate mb-0.5" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.25)' }}>
                  SECTION 1 · UNIT {selectedModule?.order || 1}
                </div>
                <div className="text-sm sm:text-base md:text-lg lg:text-2xl font-extrabold leading-tight truncate" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  {selectedModule?.title || 'Module Title'}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile & Tablet Compact HUD Bar */}
          <div className="flex lg:hidden items-center justify-between gap-2 mt-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              <HUDPill
                compact
                icon={<Zap size={14} />}
                value={user?.xp || 0}
                label="XP"
                color="orange"
              />
              <HUDPill
                compact
                icon={<Flame size={14} />}
                value={user?.streak?.current || 0}
                label="Streak"
                color="red"
              />
            </div>

            <button
              onClick={() => setShowMobileLeaderboard(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 text-purple-700 font-bold text-xs sm:text-sm shadow-md border-2 border-purple-200 hover:bg-purple-50 transition-colors flex-shrink-0"
            >
              <Trophy size={15} className="text-yellow-500" />
              <span>{userRank ? `Rank #${userRank}` : 'Leaderboard'}</span>
            </button>
          </div>
        </div>

        {/* Island World Map */}
        <div className="w-full max-w-[1440px] mx-auto flex-1 pb-8 sm:pb-12">
          <div className="relative w-full">
            <svg
              viewBox={svgViewBox}
              className="w-full h-auto block"
              preserveAspectRatio="xMidYMin meet"
            >
              <SVGDefs />

              <MountainRange width={1200} baseY={430} />

              {!isMobile && (
                <>
                  <FloatingIsland
                    cx={180}
                    cy={250}
                    width={300}
                    height={240}
                    hasWaterfall
                    trees={[[-0.4, -0.4, 0.8], [0.1, -0.55, 1], [0.35, -0.3, 0.7]]}
                  />

                  <FloatingIsland
                    cx={1020}
                    cy={190}
                    width={250}
                    height={200}
                    trees={[[-0.3, -0.3, 0.8], [0, -0.5, 1], [0.3, -0.25, 0.75]]}
                  />

                  <FloatingIsland
                    cx={200}
                    cy={690}
                    width={260}
                    height={190}
                    trees={[[-0.25, -0.3, 0.9], [0.2, -0.4, 0.8]]}
                  >
                    <A5XMascotLeft x={200} y={570} scale={isTablet ? 0.85 : 1} />
                  </FloatingIsland>

                  <FloatingIsland
                    cx={1090}
                    cy={640}
                    width={240}
                    height={170}
                    trees={[[-0.2, -0.3, 0.8], [0.25, -0.3, 0.9]]}
                  />
                </>
              )}

              <WorldScene
                height={viewBoxHeight}
                pathPoints={testPathPoints}
                currentNodeIndex={currentNodeIndex}
                moduleId={selectedModule?._id}
              />

              <CloudLayer width={1200} bottom={viewBoxHeight - 170} />

              {!isMobile ? (
                <FloatingIsland
                  cx={930}
                  cy={560}
                  width={300}
                  height={190}
                  trees={[[-0.35, -0.35, 0.9], [0.3, -0.4, 1]]}
                >
                  <A5XMascot x={930} y={440} scale={isTablet ? 0.85 : 1} />
                </FloatingIsland>
              ) : (
                <A5XMascot x={765} y={110} scale={0.55} />
              )}

              {nodes.map((node) => (
                <React.Fragment key={node.lecture._id}>
                  <LectureNode
                    lecture={node.lecture}
                    index={node.index}
                    position={node.position}
                    status={node.status}
                    onClick={handleLectureClick}
                  />
                  <NodeLabel
                    text={node.label}
                    position={node.position}
                    status={node.status}
                    index={node.index}
                    isMobile={isMobile}
                  />
                  {node.status === 'current' && (
                    <StartChip position={node.position} />
                  )}
                </React.Fragment>
              ))}
            </svg>

            {/* Desktop Left HUD */}
            <div className="hidden lg:flex absolute top-4 left-4 flex-col gap-3 z-20">
              <HUDPill
                icon={<Zap size={20} />}
                value={user?.xp || 0}
                label="Total XP"
                color="orange"
              />
              <HUDPill
                icon={<Flame size={20} />}
                value={user?.streak?.current || 0}
                label="Day Streak"
                color="red"
              />
            </div>

            {/* Desktop Right Leaderboard */}
            <div className="hidden lg:block absolute top-4 right-4 z-20">
              <LeaderboardCard
                users={leaderboard}
                currentUserId={user?._id}
                userRank={userRank}
              />
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Leaderboard Modal */}
        <AnimatePresence>
          {showMobileLeaderboard && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileLeaderboard(false)}
              className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4 lg:hidden"
              style={{ backdropFilter: 'blur(4px)' }}
            >
              <div
                className="w-full max-w-sm"
                onClick={(e) => e.stopPropagation()}
              >
                <LeaderboardCard
                  fullWidth
                  users={leaderboard}
                  currentUserId={user?._id}
                  userRank={userRank}
                  onClose={() => setShowMobileLeaderboard(false)}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Lecture Details Sheet */}
        <LectureDetailsSheet
          lecture={selectedLecture}
          isOpen={showLectureSheet}
          onClose={() => setShowLectureSheet(false)}
          onNavigate={handleNavigateToLecture}
          isLocked={selectedLecture && nodes.find(n => n.lecture._id === selectedLecture._id)?.status === 'locked'}
        />

        {/* Quiz Modal */}
        <AnimatePresence>
          {showQuizModal && selectedLecture && selectedModule && (
            <LectureQuiz
              lecture={{
                ...selectedLecture,
                courseId: courseId,
                moduleId: selectedModule._id,
              }}
              onClose={() => setShowQuizModal(false)}
            />
          )}
        </AnimatePresence>

        {/* Video Player Modal */}
        {showVideoPlayer && videoLecture && (
          <VideoPlayerModal
            resource={{
              ...videoLecture,
              courseId: courseId,
              moduleId: videoLecture.moduleId || moduleId
            }}
            onClose={handleCloseVideoPlayer}
            onProgressUpdate={handleProgressUpdate}
          />
        )}
      </div>
    </>
  );
}