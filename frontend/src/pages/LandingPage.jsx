import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  HiOutlineSparkles, HiOutlineBriefcase, HiOutlineLightningBolt,
  HiOutlineShieldCheck, HiOutlineChip, HiOutlineGlobeAlt,
  HiArrowRight, HiOutlineCheckCircle,
} from 'react-icons/hi'

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show:   { opacity: 1, y: 0,  transition: { duration: 0.55, ease: 'easeOut' } },
}

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } }

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative overflow-hidden bg-white dark:bg-gray-950 py-24 sm:py-32">
      {/* Background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-brand-100/60 dark:bg-brand-900/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full bg-purple-100/60 dark:bg-purple-900/20 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div variants={stagger} initial="hidden" animate="show"
          className="text-center max-w-4xl mx-auto">

          <motion.div variants={fadeUp}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-900/30 border border-brand-100 dark:border-brand-800 text-brand-600 dark:text-brand-400 text-sm font-medium mb-8">
            <HiOutlineSparkles className="w-4 h-4" />
            AI-Powered Job Search — Now in Beta
          </motion.div>

          <motion.h1 variants={fadeUp}
            className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-[1.08] mb-6">
            Find Your Dream Job
            <br />
            <span className="bg-gradient-to-r from-brand-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent">
              Powered by AI
            </span>
          </motion.h1>

          <motion.p variants={fadeUp}
            className="text-xl text-gray-500 dark:text-gray-400 leading-relaxed mb-10 max-w-2xl mx-auto">
            CareerLaunch AI aggregates live jobs from official company career portals and uses Gemini AI to
            match you with roles that fit your profile — no middle-men, no spam.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup" className="btn-primary text-base px-8 py-3.5">
              Get Started Free <HiArrowRight className="w-5 h-5" />
            </Link>
            <a href="#how" className="btn-secondary text-base px-8 py-3.5">
              See How It Works
            </a>
          </motion.div>

          {/* Social proof */}
          <motion.div variants={fadeUp} className="flex items-center justify-center gap-2 mt-10 text-sm text-gray-400 dark:text-gray-500">
            <div className="flex -space-x-2">
              {['A','B','C','D','E'].map(l => (
                <div key={l} className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-purple-500 border-2 border-white dark:border-gray-950 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">{l}</span>
                </div>
              ))}
            </div>
            <span>Join <strong className="text-gray-700 dark:text-gray-300">10,000+</strong> job seekers already using CareerLaunch AI</span>
          </motion.div>
        </motion.div>

        {/* Hero card mockup */}
        <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7 }}
          className="mt-20 max-w-4xl mx-auto">
          <div className="card p-6 shadow-2xl dark:shadow-brand-900/20">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
            </div>
            <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 mb-6">
              <HiOutlineBriefcase className="w-5 h-5 text-gray-400" />
              <span className="text-sm text-gray-400 dark:text-gray-500">Search "Frontend Engineer" in "Bangalore"…</span>
              <span className="ml-auto px-3 py-1 rounded-lg bg-brand-600 text-white text-xs font-semibold">AI Search</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { co: 'Google', role: 'Software Engineer III', loc: 'Bangalore', tag: 'L4 · ₹25-40L' },
                { co: 'Microsoft', role: 'Frontend Developer', loc: 'Hyderabad', tag: 'SDE2 · ₹28-45L' },
                { co: 'Amazon', role: 'SDE-1', loc: 'Chennai', tag: 'Entry · ₹18-28L' },
                { co: 'Flipkart', role: 'React Developer', loc: 'Bangalore', tag: 'Mid · ₹20-35L' },
              ].map(j => (
                <div key={j.co} className="flex items-start gap-3 p-3 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-brand-200 dark:hover:border-brand-700 transition-colors cursor-pointer group">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">{j.co[0]}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{j.role}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{j.co} · {j.loc}</p>
                    <span className="badge bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 mt-1">{j.tag}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// ─── Features ─────────────────────────────────────────────────────────────────
const features = [
  { icon: HiOutlineChip,         color: 'from-brand-400 to-purple-500',  title: 'Gemini AI Matching',       desc: 'Our AI analyses your profile and recommends jobs that actually fit you — based on skills, experience and goals.' },
  { icon: HiOutlineGlobeAlt,     color: 'from-green-400 to-teal-500',    title: 'Official Career Portals',  desc: 'Jobs are sourced directly from company career pages — no duplicate listings, no expired posts.' },
  { icon: HiOutlineLightningBolt, color: 'from-yellow-400 to-orange-500', title: 'Real-Time Updates',       desc: 'Live job listings updated continuously. Be the first to apply when a role goes live.' },
  { icon: HiOutlineShieldCheck,  color: 'from-indigo-400 to-blue-500',   title: 'Verified Listings',       desc: 'Every job is linked to the original source. Zero fake jobs, zero phishing links.' },
  { icon: HiOutlineBriefcase,    color: 'from-pink-400 to-rose-500',     title: 'Smart Applications',      desc: 'Track all your applications in one dashboard. AI-powered cover letter generation coming soon.' },
  { icon: HiOutlineSparkles,     color: 'from-cyan-400 to-sky-500',      title: 'Career Insights',         desc: 'Get AI-powered salary benchmarks, skill gap analysis, and interview preparation tips.' },
]

function Features() {
  return (
    <section id="features" className="py-24 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-16">
          <span className="badge bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 text-sm px-3 py-1 mb-4 inline-block">Features</span>
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Everything you need to land your dream job</h2>
          <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            From discovering jobs to tracking applications — all in one intelligent platform.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              className="card p-6 hover:shadow-md transition-shadow">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4`}>
                <f.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── How it works ─────────────────────────────────────────────────────────────
const steps = [
  { n: '01', title: 'Create your profile', desc: 'Add your skills, experience, degree, and job preferences.' },
  { n: '02', title: 'AI analyses your profile', desc: 'Gemini AI maps your skills to real-world job requirements.' },
  { n: '03', title: 'Browse personalised jobs', desc: 'See live job listings matched specifically to your profile.' },
  { n: '04', title: 'Apply directly', desc: 'Click through to the official company careers page — no middle layers.' },
]

function HowItWorks() {
  return (
    <section id="how" className="py-24 bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-16">
          <span className="badge bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 text-sm px-3 py-1 mb-4 inline-block">How It Works</span>
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">From profile to offer in 4 steps</h2>
          <p className="text-lg text-gray-500 dark:text-gray-400 max-w-xl mx-auto">Simple, transparent, and built around your success.</p>
        </motion.div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((s, i) => (
            <motion.div key={s.n} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="relative">
              <div className="text-5xl font-black text-brand-100 dark:text-brand-900 mb-3 select-none">{s.n}</div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{s.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Pricing ──────────────────────────────────────────────────────────────────
const plans = [
  {
    name: 'Free', price: '₹0', period: 'forever', highlight: false,
    features: ['Up to 50 job views / month', 'Basic AI recommendations', 'Application tracker (5 apps)', 'Email support'],
  },
  {
    name: 'Pro', price: '₹499', period: 'per month', highlight: true,
    features: ['Unlimited job views', 'Advanced AI matching', 'Unlimited applications', 'Resume AI review', 'Priority support', 'Early access to new features'],
  },
  {
    name: 'Enterprise', price: 'Custom', period: 'contact us', highlight: false,
    features: ['Everything in Pro', 'Team collaboration', 'Bulk applications', 'Dedicated account manager', 'Custom integrations'],
  },
]

function Pricing() {
  return (
    <section id="pricing" className="py-24 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-16">
          <span className="badge bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-sm px-3 py-1 mb-4 inline-block">Pricing</span>
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Simple, transparent pricing</h2>
          <p className="text-lg text-gray-500 dark:text-gray-400">Start free. Upgrade when you need more.</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((p, i) => (
            <motion.div key={p.name} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className={`card p-8 relative flex flex-col ${p.highlight ? 'ring-2 ring-brand-500 shadow-lg shadow-brand-500/10' : ''}`}>
              {p.highlight && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="px-3 py-1 bg-brand-600 text-white text-xs font-semibold rounded-full">Most Popular</span>
                </div>
              )}
              <h3 className="font-bold text-gray-900 dark:text-white text-xl mb-1">{p.name}</h3>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-4xl font-black text-gray-900 dark:text-white">{p.price}</span>
              </div>
              <p className="text-sm text-gray-400 mb-6">{p.period}</p>
              <ul className="space-y-3 mb-8 flex-1">
                {p.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <HiOutlineCheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link to="/signup"
                className={p.highlight ? 'btn-primary w-full justify-center' : 'btn-outline w-full justify-center'}>
                Get Started
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── CTA ──────────────────────────────────────────────────────────────────────
function CTA() {
  return (
    <section className="py-24 bg-white dark:bg-gray-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Ready to launch your career?
          </h2>
          <p className="text-lg text-gray-500 dark:text-gray-400 mb-8">
            Join thousands of professionals who found their dream jobs through CareerLaunch AI.
          </p>
          <Link to="/signup" className="btn-primary text-base px-10 py-3.5">
            Create Free Account <HiArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <Pricing />
      <CTA />
    </>
  )
}
