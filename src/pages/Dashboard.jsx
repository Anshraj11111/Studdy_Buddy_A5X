import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { useAuthStore } from '../store/authStore'
import { useThemeStore } from '../store/themeStore'
import { doubtAPI, communityAPI, roomAPI } from '../services/api'
import Badge from '../components/Badge'
import Button from '../components/Button'
import Navbar from '../components/Navbar'
import CountUp from '../components/CountUp'
import { StatCardSkeleton, ListItemSkeleton } from '../components/Skeleton'
import Reveal from '../components/Reveal'
import { SpotlightCard, PressableButton, Confetti } from '../components/motion'
import { Link, useNavigate } from 'react-router-dom'
import {
  MessageSquare, Users, BookOpen, Zap, TrendingUp, X, MessageCircle,
  Target, ArrowUpRight, Flame, Activity, Trophy, Cpu
} from 'lucide-react'

function Sparkline({ color = '#8b5cf6', data = [3,5,2,8,4,9,6,11,8,13] }) {
  const max = Math.max(...data), min = Math.min(...data)
  const range = max - min || 1
  const w = 100, h = 36
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w
    const y = h - ((v - min) / range) * (h - 6) - 3
    return `${x},${y}`
  }).join(' ')
  const fillPts = `0,${h} ${pts} ${w},${h}`
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" style={{ width: '100%' }}>
      <defs>
        <linearGradient id={`fill-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polygon points={fillPts} fill={`url(#fill-${color.replace('#','')})`} />
      <polyline points={pts} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  )
}

export default function Dashboard() {
  const { user, refreshProfile } = useAuthStore()
  const { theme } = useThemeStore()
  const isDark = theme === 'dark'
  const navigate = useNavigate()
  
  const [doubts, setDoubts] = useState([])
  const [communities, setCommunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedMatch, setSelectedMatch] = useState(null)
  const [showMatchModal, setShowMatchModal] = useState(false)
  const [matchedRoom, setMatchedRoom] = useState(null)
  const [showConfetti, setShowConfetti] = useState(false)

  // Parallax scroll effect for stats
  const statsRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: statsRef,
    offset: ["start end", "end start"]
  })
  const statsY = useTransform(scrollYProgress, [0, 1], [50, -50])

  // Celebrate milestones
  useEffect(() => {
    if (user?.xp) {
      const milestones = [100, 300, 700, 1700] // Level thresholds
      const prevXP = sessionStorage.getItem('prevXP')
      
      if (prevXP) {
        const prev = parseInt(prevXP)
        const crossed = milestones.find(m => prev < m && user.xp >= m)
        if (crossed) {
          setShowConfetti(true)
        }
      }
      
      sessionStorage.setItem('prevXP', user.xp.toString())
    }
  }, [user?.xp])

  // Refresh profile on mount to sync latest hasFreeAccess status
  useEffect(() => {
    refreshProfile()
  }, [refreshProfile])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [doubtsRes, communitiesRes] = await Promise.all([
          // Sirf apne doubts fetch karo — userId filter + limit 5 at API level
          doubtAPI.list(1, 5, undefined, undefined, user._id),
          communityAPI.list(1, 5),
        ])
        setDoubts(doubtsRes.data.data?.doubts || [])
        setCommunities(communitiesRes.data.data?.communities || [])
      } catch (err) {
        console.error('Failed to fetch data:', err)
      } finally {
        setLoading(false)
      }
    }
    if (user) {
      // 200ms delay hataya — user already available hai yahan
      fetchData()
    }
  }, [user])

  // Recalculate stats when data changes
  const stats = [
    { icon: MessageSquare, label: 'Active Doubts', value: doubts.length, color: '#6366f1', spark: [2,4,3,7,5,8,6,9,7,10] },
    { icon: Users, label: 'Communities', value: communities.length, color: '#8b5cf6', spark: [1,3,2,5,4,6,5,8,6,9] },
    { icon: Target, label: 'Resolved', value: doubts.filter(d => d.status === 'resolved').length, color: '#06b6d4', spark: [3,2,5,4,8,6,9,7,11,9] },
    { icon: Flame, label: 'XP Points', value: user?.xp ?? 0, color: '#f59e0b', spark: [1,2,1,4,3,6,5,8,7,10] },
  ]

  console.log('Dashboard Stats:', { userXP: user?.xp, doubtsCount: doubts.length, communitiesCount: communities.length });

  const getXPLevel = (xp) => {
    // Define level thresholds
    const levels = [
      { name: 'Beginner', min: 0, max: 100, bar: 'linear-gradient(90deg,#6366f1,#8b5cf6)' },
      { name: 'Intermediate', min: 100, max: 300, bar: 'linear-gradient(90deg,#8b5cf6,#a78bfa)' },
      { name: 'Expert', min: 300, max: 700, bar: 'linear-gradient(90deg,#06b6d4,#3b82f6)' },
      { name: 'Master', min: 700, max: 1700, bar: 'linear-gradient(90deg,#f59e0b,#f97316)' },
    ]
    
    // Find current level
    let currentLevel = levels[levels.length - 1] // Default to max level
    for (let i = 0; i < levels.length; i++) {
      if (xp < levels[i].max) {
        currentLevel = levels[i]
        break
      }
    }
    
    // Calculate progress within current level
    const progress = xp - currentLevel.min
    const levelRange = currentLevel.max - currentLevel.min
    const isMaxLevel = xp >= levels[levels.length - 1].max
    
    return {
      level: currentLevel.name,
      progress: isMaxLevel ? levelRange : progress, // Cap at max if at highest level
      max: levelRange,
      bar: currentLevel.bar,
      remaining: isMaxLevel ? 0 : (currentLevel.max - xp),
      isMaxLevel,
      currentXP: xp,
      nextLevelXP: currentLevel.max
    }
  }
  const xpLevel = getXPLevel(user?.xp || 0)

  const handleViewMatch = async (doubt, e) => {
    e.preventDefault(); e.stopPropagation()
    if (doubt.status !== 'matched') return
    try {
      const roomsRes = await roomAPI.list()
      const rooms = roomsRes.data.data?.rooms || roomsRes.data.data || []
      const room = rooms.find(r => {
        const d1 = r.doubt1?._id || r.doubt1
        const d2 = r.doubt2?._id || r.doubt2
        return String(d1) === String(doubt._id) || String(d2) === String(doubt._id)
      })
      if (room) { setSelectedMatch(doubt); setMatchedRoom(room); setShowMatchModal(true) }
      else alert('Match details not found')
    } catch { alert('Failed to load match details') }
  }

  return (
    <div className="flex flex-col min-h-screen" style={{ position: "relative" }}>
      {/* Confetti celebration */}
      <Confetti show={showConfetti} onComplete={() => setShowConfetti(false)} />
      
      {/* Navbar */}
      <Navbar />

      {/* Background */}
      <div style={{ 
        position: "fixed", 
        inset: 0, 
        zIndex: 0, 
        backgroundImage: isDark ? "url(/dashboard1.png)" : "url(/dashboard-light.png)", 
        backgroundSize: "cover", 
        backgroundPosition: "center", 
        backgroundAttachment: "fixed" 
      }} />
      <div style={{ position: "fixed", inset: 0, zIndex: 1, background: isDark ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.2)" }} />

      {/* Main content */}
      <div className="relative flex-1 mt-16 px-3 sm:px-4 py-3 sm:py-5 space-y-2 overflow-x-hidden max-w-7xl mx-auto w-full" style={{ zIndex: 5 }}>

        {/* HERO */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="lg:col-span-2">
            <div className="relative rounded-lg overflow-hidden" style={{ minHeight: "260px", background: 'var(--bg-secondary)', border: "1px solid var(--border-primary)" }}>
              <div className="relative z-10 p-7">
                <motion.div className="flex items-center gap-2 mb-3" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                  <motion.span className="w-2 h-2 rounded-full bg-green-500 inline-block" animate={{ scale: [1,1.5,1], opacity: [1,0.5,1] }} transition={{ duration: 1.5, repeat: Infinity }} />
                  <span className="text-green-500" style={{ fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase" }}>System Online</span>
                  <span className="text-theme-tertiary" style={{ margin: "0 4px" }}>|</span>
                  <span className="text-theme-tertiary" style={{ fontSize: "0.7rem" }}>Studdy Buddy</span>
                </motion.div>
                <motion.div className="text-3xl font-bold text-theme-primary mb-1" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>Welcome back,</motion.div>
                <div className="flex items-center flex-wrap mb-3">
                  {(user?.name?.split(" ")[0] || "Student").split("").map((letter, i) => (
                    <motion.span key={i} className="text-3xl font-bold text-indigo-500"
                      initial={{ opacity: 0, y: 20, scale: 0.5 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: 0.5 + i * 0.07, type: "spring", stiffness: 250, damping: 15 }}
                    >{letter}</motion.span>
                  ))}
                  <motion.span className="text-3xl font-bold text-theme-primary ml-1"
                    initial={{ opacity: 0, scale: 0, rotate: -30 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ delay: 0.5 + (user?.name?.split(" ")[0] || "Student").length * 0.07 + 0.1, type: "spring", stiffness: 300 }}
                  >! </motion.span>
                </div>
                <motion.p className="text-theme-secondary" style={{ fontSize: "0.8rem", marginBottom: "1rem" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.0 }}>
                  <span style={{ color: "#6366f1" }}>&gt;</span> Learn. Connect. Innovate.
                  <motion.span 
                    className="inline-block ml-1 align-middle" 
                    style={{ width: "2px", height: "14px", background: "#6366f1" }} 
                    animate={{ opacity: [1,0,1,0,1,0,1,1] }} 
                    transition={{ duration: 0.8, times: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 1], repeat: 0 }} 
                  />
                </motion.p>
                <motion.div className="flex flex-wrap gap-2 mb-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
                  {[
                    { label: "Robotics", icon: "🤖", bgClass: "bg-blue-100 dark:bg-blue-500/20", textClass: "text-blue-600 dark:text-blue-300" },
                    { label: "AI / ML",  icon: "🧠", bgClass: "bg-purple-100 dark:bg-purple-500/20", textClass: "text-purple-600 dark:text-purple-300" },
                    { label: "IoT",      icon: "📡", bgClass: "bg-cyan-100 dark:bg-cyan-500/20", textClass: "text-cyan-600 dark:text-cyan-300" },
                    { label: "Electronics", icon: "⚡", bgClass: "bg-yellow-100 dark:bg-yellow-500/20", textClass: "text-yellow-600 dark:text-yellow-300" },
                    { label: "Entrepreneurship", icon: "💡", bgClass: "bg-green-100 dark:bg-green-500/20", textClass: "text-green-600 dark:text-green-300" },
                  ].map((tag, i) => (
                    <motion.span key={tag.label} className={`px-3 py-1 rounded-full text-xs font-medium ${tag.bgClass} ${tag.textClass}`}
                      initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2 + i * 0.08, type: "spring" }}
                      whileHover={{ scale: 1.1, y: -2 }}
                    >{tag.icon} {tag.label}</motion.span>
                  ))}
                </motion.div>
                {/* Duplicate hero stats removed - main stats shown in dedicated section below */}
              </div>
            </div>
          </motion.div>

          {/* XP Card */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            <div className="rounded-lg p-5 h-full relative overflow-hidden" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-primary)", minHeight: "260px" }}>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-indigo-500 mb-1" style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>// Level</p>
                    <motion.p className="text-2xl font-bold text-theme-primary" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>{xpLevel.level}</motion.p>
                    <motion.p className="text-2xl mt-1" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.7, type: "spring" }}>{xpLevel.icon}</motion.p>
                  </div>
                  <motion.div 
                    className="w-11 h-11 rounded-lg flex items-center justify-center bg-yellow-100 dark:bg-yellow-500/20" 
                    style={{ border: '1px solid #fcd34d' }}
                    whileHover={{ 
                      scale: 1.1, 
                      rotate: [0, -10, 10, -10, 0],
                      transition: { 
                        rotate: { duration: 0.5, ease: "easeInOut" },
                        scale: { duration: 0.2 }
                      }
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Trophy style={{ width: "1.3rem", height: "1.3rem", color: "#f59e0b" }} />
                  </motion.div>
                </div>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-theme-tertiary">Progress</span>
                    <span className="text-indigo-500 font-medium">{xpLevel.progress}/{xpLevel.max} XP</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--bg-primary)" }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: Math.min((xpLevel.progress / xpLevel.max) * 100, 100) + "%" }} transition={{ duration: 1.5, delay: 0.8, ease: "easeOut" }} className="h-full rounded-full" style={{ background: '#6366f1' }} />
                  </div>
                  <p className="text-theme-tertiary text-xs">
                    {xpLevel.isMaxLevel ? 'Max level reached! 🎉' : `${xpLevel.remaining} XP to next level`}
                  </p>
                </div>
                <div style={{ height: "1px", background: "var(--border-primary)", marginBottom: "12px" }} />
                <div className="flex items-center gap-2 text-theme-tertiary text-xs">
                  <Cpu style={{ width: "0.85rem", height: "0.85rem", color: "#6366f1" }} />
                  <span>Keep learning to level up!</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* STATS */}
        <motion.div 
          ref={statsRef}
          style={{ y: statsY }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {loading ? (
            // Show skeletons while loading
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <StatCardSkeleton />
              </div>
            ))
          ) : (
            stats.map((stat, i) => {
              const Icon = stat.icon
              return (
                <Reveal key={i} delay={i * 0.1}>
                  <motion.div whileHover={{ y: -5, scale: 1.02, transition: { duration: 0.2 } }}>
                    <div className="rounded-lg p-4 relative overflow-hidden group h-[160px] flex flex-col" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-primary)" }}>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5 mb-2">
                            <Icon style={{ width: "0.9rem", height: "0.9rem", color: stat.color }} />
                            <span className="text-theme-secondary text-xs">{stat.label}</span>
                          </div>
                          <div className="text-3xl font-bold text-theme-primary">
                            <CountUp key={stat.value} end={stat.value} duration={1.5} />
                          </div>
                        </div>
                        {/* Removed fake trend percentages - only show if real data exists */}
                      </div>
                      <div className="mt-auto">
                        <Sparkline color={stat.color} data={stat.spark} />
                      </div>
                    </div>
                  </motion.div>
                </Reveal>
              )
            })
          )}
        </motion.div>

        {/* QUICK ACTIONS */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          {/* Gradient overlay panel for readability */}
          <div className="relative rounded-xl p-5 mb-3" style={{ 
            background: isDark 
              ? 'linear-gradient(135deg, rgba(10,8,30,0.85) 0%, rgba(15,12,31,0.75) 100%)'
              : 'linear-gradient(135deg, rgba(248,250,252,0.90) 0%, rgba(255,255,255,0.80) 100%)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--border-primary)'
          }}>
            <div className="flex items-center gap-2 mb-4">
              <div style={{ width: "2px", height: "18px", borderRadius: "99px", background: "#6366f1" }} />
              <h2 className="text-indigo-500 text-xs uppercase tracking-wider font-semibold">// Quick Actions</h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { to: "/doubts/new",  icon: MessageSquare, title: "Ask Doubt",        desc: "Get help from community",  color: "#6366f1" },
              { to: "/mentors",     icon: Users,         title: "Find Mentors",     desc: "Connect with experts",     color: "#8b5cf6" },
              { to: "/communities", icon: Activity,      title: "Join Communities", desc: "Explore amazing people",   color: "#06b6d4" },
              { to: "/resources",   icon: BookOpen,      title: "Browse Resources", desc: "Learn and grow daily",     color: "#f59e0b" },
            ].map((action, idx) => {
              const Icon = action.icon
              return (
                <Link key={action.to} to={action.to}>
                  <SpotlightCard 
                    className="rounded-lg p-4 h-[88px]" 
                    spotlightColor={action.color}
                  >
                    <div className="flex items-center justify-between h-full">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: action.color + "18", border: "1px solid " + action.color + "30" }}>
                          <Icon style={{ width: "1.1rem", height: "1.1rem", color: action.color }} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-theme-primary">{action.title}</p>
                          <p className="text-theme-tertiary text-xs">{action.desc}</p>
                        </div>
                      </div>
                      <motion.div 
                        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" 
                        style={{ background: action.color + "20", border: "1px solid " + action.color + "30" }}
                        initial={{ opacity: 0, x: -10 }}
                        whileHover={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ArrowUpRight style={{ width: "0.85rem", height: "0.85rem", color: action.color }} />
                      </motion.div>
                    </div>
                  </SpotlightCard>
                </Link>
              )
            })}
          </div>
          </div>
        </motion.div>

        {/* RECENT ACTIVITY */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* My Recent Doubts */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div style={{ width: "2px", height: "18px", borderRadius: "99px", background: "#6366f1" }} />
                <h2 className="text-indigo-500 text-xs uppercase tracking-wider">// My Recent Doubts</h2>
              </div>
              <Link to="/doubts" className="text-xs text-indigo-500 hover:text-indigo-400 transition-colors">View All →</Link>
            </div>
            <div className="space-y-3">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i}>
                    <ListItemSkeleton />
                  </div>
                ))
              ) : doubts.length > 0 ? (
                doubts.slice(0, 3).map((doubt, i) => (
                  <motion.div
                    key={doubt._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                    whileHover={{ x: 4 }}
                    className="rounded-lg p-4 cursor-pointer"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-primary)" }}
                    onClick={() => navigate(`/doubts`)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-sm text-theme-primary line-clamp-1">{doubt.title}</h4>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        doubt.status === 'resolved' ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' :
                        doubt.status === 'matched' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' :
                        'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300'
                      }`}>
                        {doubt.status}
                      </span>
                    </div>
                    <p className="text-theme-tertiary text-xs line-clamp-2 mb-2">{doubt.description}</p>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-xs" style={{ background: "#e0e7ff", color: "#6366f1" }}>
                        {doubt.topic}
                      </span>
                      <span className="text-theme-tertiary text-xs">
                        {new Date(doubt.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="rounded-lg p-8 text-center" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-primary)" }}>
                  <MessageSquare size={32} className="mx-auto mb-2 text-indigo-500 opacity-50" />
                  <p className="text-theme-secondary text-sm">No doubts yet</p>
                  <Link to="/doubts/new" className="text-xs text-indigo-500 hover:text-indigo-400 mt-2 inline-block">
                    Post your first doubt →
                  </Link>
                </div>
              )}
            </div>
          </motion.div>

          {/* My Communities */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div style={{ width: "2px", height: "18px", borderRadius: "99px", background: "#8b5cf6" }} />
                <h2 className="text-purple-500 text-xs uppercase tracking-wider">// My Communities</h2>
              </div>
              <Link to="/communities" className="text-xs text-purple-500 hover:text-purple-400 transition-colors">View All →</Link>
            </div>
            <div className="space-y-3">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i}>
                    <ListItemSkeleton />
                  </div>
                ))
              ) : communities.length > 0 ? (
                communities.slice(0, 3).map((community, i) => (
                  <motion.div
                    key={community._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + i * 0.1 }}
                    whileHover={{ x: 4 }}
                    className="rounded-lg p-4 cursor-pointer"
                    style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-primary)" }}
                    onClick={() => navigate(`/communities`)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-white font-bold" style={{ background: "linear-gradient(135deg, #8b5cf6, #a78bfa)" }}>
                        {community.name?.charAt(0).toUpperCase() || 'C'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm text-theme-primary mb-1 line-clamp-1">{community.name}</h4>
                        <p className="text-theme-tertiary text-xs line-clamp-2 mb-2">{community.description}</p>
                        <div className="flex items-center gap-2 text-xs text-theme-tertiary">
                          <Users size={12} />
                          <span>{community.memberCount || 0} members</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="rounded-lg p-8 text-center" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-primary)" }}>
                  <Users size={32} className="mx-auto mb-2 text-purple-500 opacity-50" />
                  <p className="text-theme-secondary text-sm">No communities yet</p>
                  <Link to="/communities" className="text-xs text-purple-500 hover:text-purple-400 mt-2 inline-block">
                    Explore communities →
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </div>

      </div>

      {/* MATCH MODAL */}
      <AnimatePresence>
        {showMatchModal && selectedMatch && matchedRoom && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop" style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)" }} onClick={() => setShowMatchModal(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="rounded-lg max-w-xl w-full max-h-[88vh] overflow-y-auto modal-content" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-primary)" }} onClick={(e) => e.stopPropagation()}>
              <div className="p-5 flex justify-between items-start rounded-t-lg" style={{ background: "var(--bg-primary)", borderBottom: "1px solid var(--border-primary)" }}>
                <div>
                  <h2 className="text-lg font-bold text-theme-primary mb-0.5"> Match Found!</h2>
                  <p className="text-indigo-500 text-xs">You have been matched with another student</p>
                </div>
                <button onClick={() => setShowMatchModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"><X size={18} className="text-theme-secondary" /></button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <p className="text-indigo-500 text-xs uppercase tracking-wider mb-2">// Your Doubt</p>
                  <div className="rounded-lg p-4" style={{ background: "var(--bg-primary)", border: "1px solid var(--border-primary)" }}>
                    <h4 className="font-semibold text-sm text-theme-primary mb-1">{selectedMatch.title}</h4>
                    <p className="text-theme-secondary text-xs mb-2">{selectedMatch.description}</p>
                    <Badge>{selectedMatch.topic}</Badge>
                  </div>
                </div>
                <div>
                  <p className="text-indigo-500 text-xs uppercase tracking-wider mb-2">// Matched Student</p>
                  {(() => {
                    const matchedDoubt = matchedRoom.doubt1?._id === selectedMatch._id ? matchedRoom.doubt2 : matchedRoom.doubt1
                    const matchedUser  = matchedRoom.student1?._id === user._id ? matchedRoom.student2 : matchedRoom.student1
                    return (
                      <>
                        <div className="rounded-lg p-4 mb-3" style={{ background: "var(--bg-primary)", border: "1px solid var(--border-primary)" }}>
                          <div className="flex items-center gap-2.5 mb-3">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: "#6366f1" }}>{matchedUser?.name?.charAt(0).toUpperCase()}</div>
                            <div>
                              <p className="font-semibold text-sm text-theme-primary">{matchedUser?.name}</p>
                              <p className="text-theme-tertiary text-xs">{matchedUser?.email}</p>
                            </div>
                          </div>
                          <h4 className="font-semibold text-sm text-theme-primary mb-1">{matchedDoubt?.title}</h4>
                          <p className="text-theme-secondary text-xs mb-2">{matchedDoubt?.description}</p>
                          <Badge>{matchedDoubt?.topic}</Badge>
                        </div>
                        <div className="flex gap-2.5">
                          <Button variant="primary" className="flex-1 flex items-center justify-center gap-2" onClick={() => navigate("/chat/" + matchedRoom._id)}><MessageCircle size={16} /> Start Chat</Button>
                          <Button variant="secondary" onClick={() => setShowMatchModal(false)}>Close</Button>
                        </div>
                      </>
                    )
                  })()}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

