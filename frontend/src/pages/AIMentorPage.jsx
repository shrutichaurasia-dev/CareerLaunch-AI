import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineSparkles, HiOutlinePaperAirplane, HiOutlineChat,
  HiOutlineTrash, HiOutlinePlus, HiOutlineChevronLeft,
} from 'react-icons/hi'
import { sendChatMessage, getChatSessions, getChatSession, deleteChatSession } from '../services/jobService'
import ReactMarkdown from 'react-markdown'
import Spinner from '../components/ui/Spinner'

const SUGGESTIONS = [
  'How can I improve my resume for ATS systems?',
  'What are the top skills for a React developer in 2025?',
  'How do I negotiate a higher salary offer?',
  'What are common interview questions for freshers?',
  'Suggest a learning path to become a Backend Engineer',
]

function Message({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center flex-shrink-0 mr-2 mt-0.5">
          <HiOutlineSparkles className="w-4 h-4 text-white" />
        </div>
      )}
      <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed
        ${isUser
          ? 'bg-brand-600 text-white rounded-br-md'
          : 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-md shadow-sm'}`}>
        {isUser ? (
          <p>{msg.content}</p>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-li:my-0.5">
            <ReactMarkdown>{msg.content}</ReactMarkdown>
          </div>
        )}
        {msg.created_at && (
          <p className={`text-xs mt-1.5 ${isUser ? 'text-brand-200' : 'text-gray-400'}`}>
            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        )}
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex justify-start mb-4">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center flex-shrink-0 mr-2">
        <HiOutlineSparkles className="w-4 h-4 text-white" />
      </div>
      <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
        <div className="flex gap-1.5 items-center h-4">
          {[0, 0.2, 0.4].map(delay => (
            <motion.div key={delay} animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay }}
              className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600" />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function AIMentorPage() {
  const [sessions,    setSessions]    = useState([])
  const [activeId,    setActiveId]    = useState(null)
  const [messages,    setMessages]    = useState([])
  const [input,       setInput]       = useState('')
  const [sending,     setSending]     = useState(false)
  const [loadingSess, setLoadingSess] = useState(false)
  const [showSidebar, setShowSidebar] = useState(true)
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  useEffect(() => {
    getChatSessions().then(setSessions).catch(() => {})
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  const loadSession = async (id) => {
    setLoadingSess(true)
    setActiveId(id)
    try {
      const s = await getChatSession(id)
      setMessages(s.messages || [])
    } finally { setLoadingSess(false) }
  }

  const newChat = () => {
    setActiveId(null)
    setMessages([])
  }

  const deleteSession = async (id, e) => {
    e.stopPropagation()
    await deleteChatSession(id)
    setSessions(s => s.filter(x => x.id !== id))
    if (activeId === id) newChat()
    toast.success('Conversation deleted')
  }

  const send = async (text) => {
    const msg = (text || input).trim()
    if (!msg || sending) return
    setInput('')
    setMessages(m => [...m, { role: 'user', content: msg, created_at: new Date().toISOString() }])
    setSending(true)
    try {
      const r = await sendChatMessage(msg, activeId)
      setActiveId(r.session_id)
      setMessages(m => [...m, { role: 'assistant', content: r.reply, created_at: new Date().toISOString() }])
      // Refresh sessions list
      getChatSessions().then(setSessions).catch(() => {})
    } catch { toast.error('Failed to get response') }
    finally { setSending(false); inputRef.current?.focus() }
  }

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)] flex gap-4">
      {/* Sidebar */}
      <AnimatePresence>
        {showSidebar && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="flex-shrink-0 flex flex-col gap-2 overflow-hidden"
          >
            <div className="card p-4 flex flex-col h-full overflow-hidden">
              <button onClick={newChat} className="btn-primary w-full justify-center gap-2 text-sm mb-4">
                <HiOutlinePlus className="w-4 h-4" /> New Chat
              </button>
              <div className="flex-1 overflow-y-auto space-y-1">
                {sessions.map(s => (
                  <button key={s.id} onClick={() => loadSession(s.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-colors group flex items-center gap-2
                      ${activeId === s.id ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
                    <HiOutlineChat className="w-4 h-4 flex-shrink-0 text-gray-400" />
                    <span className="flex-1 truncate text-xs">{s.title || 'New Conversation'}</span>
                    <button onClick={(e) => deleteSession(s.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:text-red-500 transition-all">
                      <HiOutlineTrash className="w-3.5 h-3.5" />
                    </button>
                  </button>
                ))}
                {sessions.length === 0 && (
                  <p className="text-xs text-gray-400 dark:text-gray-500 text-center py-6">
                    No conversations yet
                  </p>
                )}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0 card overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
          <button onClick={() => setShowSidebar(s => !s)}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <HiOutlineChevronLeft className={`w-4 h-4 text-gray-400 transition-transform ${!showSidebar ? 'rotate-180' : ''}`} />
          </button>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center">
            <HiOutlineSparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-sm text-gray-900 dark:text-white">AI Career Mentor</h2>
            <p className="text-xs text-green-500">Online · Powered by Gemini</p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5">
          {loadingSess ? (
            <Spinner size="md" className="py-12" />
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center mb-6">
                <HiOutlineSparkles className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Ask your AI Career Mentor
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 text-center max-w-sm">
                Get expert advice on resumes, interviews, career planning, and skills — personalised to your profile.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
                {SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => send(s)}
                    className="text-left px-4 py-3 rounded-xl border border-gray-100 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 hover:border-brand-300 dark:hover:border-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/10 transition-colors">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((m, i) => <Message key={i} msg={m} />)}
              {sending && <TypingIndicator />}
              <div ref={bottomRef} />
            </>
          )}
        </div>

        {/* Input */}
        <div className="px-4 py-4 border-t border-gray-100 dark:border-gray-800">
          <div className="flex gap-3 items-end">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              placeholder="Ask about resumes, interviews, career paths…"
              rows={1}
              className="flex-1 input resize-none min-h-[44px] max-h-32 overflow-y-auto py-3 leading-relaxed"
              style={{ height: 'auto' }}
            />
            <button onClick={() => send()} disabled={!input.trim() || sending}
              className="w-11 h-11 flex items-center justify-center rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors flex-shrink-0">
              {sending
                ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <HiOutlinePaperAirplane className="w-5 h-5 rotate-90" />
              }
            </button>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 text-center">
            Powered by Gemini AI · Responses are for guidance only
          </p>
        </div>
      </div>
    </div>
  )
}
