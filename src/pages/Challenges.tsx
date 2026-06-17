import { useState, useEffect, type FormEvent } from 'react'
import Swal from 'sweetalert2'
import { challengesApi, adminApi, type Challenge, type Question, type QuestionFile } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

export default function Challenges() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null)
  const [flag, setFlag] = useState('')
  const [result, setResult] = useState<{ correct: boolean; message: string } | null>(null)

  useEffect(() => {
    challengesApi.list()
      .then((data) => {
        setChallenges(data)
        if (data.length > 0 && data[0].questions.length > 0) {
          setActiveQuestion(data[0].questions[0])
        }
      })
      .catch(console.error)
  }, [])

  async function refreshChallenges() {
    const data = await challengesApi.list()
    setChallenges(data)
    if (activeQuestion && !data.some((c) => c.questions.some((q) => q.id === activeQuestion.id))) {
      setActiveQuestion(null)
    }
  }

  async function handleDeleteChallenge(id: string, name: string) {
    const { isConfirmed } = await Swal.fire({
      title: 'PURGE CHALLENGE',
      text: `Permanently delete "${name}" and all its questions and submissions?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'PURGE',
      cancelButtonText: 'ABORT',
      background: '#111411',
      color: '#76ff65',
      confirmButtonColor: '#ff4444',
      cancelButtonColor: '#444444',
    })
    if (!isConfirmed) return
    try {
      await adminApi.deleteChallenge(id)
      if (activeQuestion && !challenges.find((c) => c.id === id)?.questions.some((q) => q.id === activeQuestion.id)) {
        setActiveQuestion(null)
      }
      setExpandedId(null)
      refreshChallenges()
    } catch (err) {
      Swal.fire({ title: 'ERROR', text: err instanceof Error ? err.message : 'Failed to delete challenge', icon: 'error', background: '#111411', color: '#ff4444' })
    }
  }

  async function handleDeleteFile(questionId: string, file: QuestionFile) {
    const { isConfirmed } = await Swal.fire({
      title: 'DELETE FILE',
      text: `Delete "${file.file_name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'DELETE',
      cancelButtonText: 'ABORT',
      background: '#111411',
      color: '#76ff65',
      confirmButtonColor: '#ff4444',
      cancelButtonColor: '#444444',
    })
    if (!isConfirmed) return
    try {
      await adminApi.deleteQuestionFile(questionId, file.id)
      refreshChallenges()
    } catch (err) {
      Swal.fire({ title: 'ERROR', text: err instanceof Error ? err.message : 'Failed to delete file', icon: 'error', background: '#111411', color: '#ff4444' })
    }
  }

  async function handleDownloadFile(questionId: string, file: QuestionFile) {
    try {
      const blob = await challengesApi.downloadFile(questionId, file.id)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file.file_name
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      Swal.fire({ title: 'ERROR', text: err instanceof Error ? err.message : 'Download failed', icon: 'error', background: '#111411', color: '#ff4444' })
    }
  }

  async function handleDeleteQuestion(id: string, title: string) {
    const { isConfirmed } = await Swal.fire({
      title: 'PURGE QUESTION',
      text: `Permanently delete "${title}"? This cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'PURGE',
      cancelButtonText: 'ABORT',
      background: '#111411',
      color: '#76ff65',
      confirmButtonColor: '#ff4444',
      cancelButtonColor: '#444444',
    })
    if (!isConfirmed) return
    try {
      await adminApi.deleteQuestion(id)
      if (activeQuestion?.id === id) setActiveQuestion(null)
      refreshChallenges()
    } catch (err) {
      Swal.fire({ title: 'ERROR', text: err instanceof Error ? err.message : 'Failed to delete question', icon: 'error', background: '#111411', color: '#ff4444' })
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!activeQuestion) return
    setResult(null)
    try {
      const res = await challengesApi.submitFlag({ question_id: activeQuestion.id, submitted_flag: flag })
      setResult(res)
      setFlag('')
    } catch (err) {
      setResult({ correct: false, message: err instanceof Error ? err.message : 'Submission failed' })
    }
  }

  function toggleChallenge(id: string) {
    setExpandedId(expandedId === id ? null : id)
  }

  function selectQuestion(q: Question) {
    setActiveQuestion(q)
    setResult(null)
    setFlag('')
  }


  return (
    <main className="flex flex-1 overflow-hidden p-6 gap-6">
      <aside className="w-80 flex flex-col gap-4">
        <div className="bg-surface-container-high p-2 border-2 border-primary-fixed-dim">
          <div className="bg-primary-fixed text-on-primary-fixed px-2 py-1 font-bold text-label-md uppercase mb-2">
            ARCHIVE_BROWSER
          </div>
          <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-250px)] pr-2">
            {challenges.map((c) => {
              const isExpanded = expandedId === c.id
              return (
                <div key={c.id} className="border border-outline-variant">
                  <button
                    onClick={() => toggleChallenge(c.id)}
                    className="w-full flex items-center justify-between px-3 py-2 text-left bg-surface-container-low hover:bg-surface-container-high transition-none cursor-crosshair"
                  >
                    <div className="overflow-hidden min-w-0">
                      <span className="text-primary-fixed font-bold text-label-md truncate block" title={c.name}>{c.name}</span>
                      <span className="text-primary-fixed-dim text-label-sm ml-2 opacity-60">{c.codename}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isAdmin && (
                        <span
                          onClick={(e) => { e.stopPropagation(); handleDeleteChallenge(c.id, c.name) }}
                          className="text-error hover:bg-error hover:text-on-error px-1 cursor-crosshair text-label-sm"
                          title="Delete challenge"
                        >
                          [X]
                        </span>
                      )}
                      <span className={`text-primary-fixed-dim transition-none ${isExpanded ? 'rotate-180' : ''}`}>
                        ▼
                      </span>
                    </div>
                  </button>
                  {isExpanded && (
                    <div className="border-t border-outline-variant p-3 space-y-2">
                      <p className="text-label-sm text-primary-fixed-dim leading-relaxed">
                        {c.description}
                      </p>
                      <div className="pt-2 border-t border-outline-variant">
                        <div className="text-label-sm text-primary-fixed-dim opacity-60 uppercase tracking-widest mb-2">
                          OBJECTIVES
                        </div>
                        {c.questions.length === 0 ? (
                          <p className="text-label-sm text-primary-fixed-dim opacity-40 italic">
                            NO ACTIVE OBJECTIVES // STAND BY...
                          </p>
                        ) : (
                          <ul className="space-y-1">
                            {c.questions.map((q) => {
                              const isActive = activeQuestion?.id === q.id
                              return (
                                  <li
                                    key={q.id}
                                    className={
                                      isActive
                                        ? 'bg-primary-fixed text-on-primary-fixed px-2 py-1 cursor-crosshair text-label-sm flex items-center justify-between min-w-0'
                                        : 'text-primary-fixed-dim opacity-80 hover:opacity-100 hover:bg-primary-fixed hover:text-on-primary-fixed p-1 px-2 cursor-crosshair transition-none text-label-sm flex items-center justify-between min-w-0'
                                    }
                                  >
                                  <div className="flex-1 truncate" onClick={() => selectQuestion(q)} title={q.title}>
                                    {q.title}
                                  </div>
                                  <span className="flex items-center gap-2 shrink-0">
                                    {q.files && q.files.length > 0 && (
                                      <span className="text-label-sm font-bold">{q.files.length}F</span>
                                    )}
                                    <span className="opacity-60">({q.points} pts)</span>
                                    {isAdmin && (
                                      <span
                                        onClick={(e) => { e.stopPropagation(); handleDeleteQuestion(q.id, q.title) }}
                                        className="text-error hover:bg-error hover:text-on-error px-1 cursor-crosshair"
                                        title="Delete question"
                                      >
                                        [X]
                                      </span>
                                    )}
                                  </span>
                                </li>
                              )
                            })}
                          </ul>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
            {!user && (
              <div className="mt-4 pt-4 border-t border-outline-variant">
                <div className="text-label-sm text-error mb-2">[!] SYSTEM_ALERTS</div>
                <div className="bg-error-container text-on-error-container p-2 text-label-sm">
                  UNAUTHORIZED ACCESS DETECTED IN NODE_09.
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex-1 flex items-end">
          <div className="w-full text-label-sm text-primary-fixed-dim border border-primary-fixed-dim p-4 opacity-50">
            <p>MEM_USG: 44.2k/64k</p>
            <p>CPU_LD: 0.02</p>
            <p>UPTIME: 1984:12:04:11:02</p>
          </div>
        </div>
      </aside>

      <section className="flex-1 flex flex-col p-6 bg-surface-container-lowest relative" style={{ border: '4px double #00e61b' }}>
        {activeQuestion ? (
          <>
              <div className="absolute top-0 left-0 w-full bg-primary-fixed px-4 py-1 flex justify-between items-center gap-4">
                <span className="text-on-primary-fixed font-bold text-label-md truncate" title={activeQuestion.title}>
                    ACTIVE_OBJECTIVE: {activeQuestion.title}
                </span>
              <span className="text-on-primary-fixed text-label-sm shrink-0">
                POINTS: {activeQuestion.points}
              </span>
            </div>

            <div className="mt-8 flex-1 flex flex-col font-body-md overflow-y-auto pr-4">
              <div className="mb-8 bg-black/40 p-4 border border-outline-variant">
                <div className="text-label-sm text-primary-fixed opacity-60 mb-2 uppercase tracking-widest">
                  // PROMPT
                </div>
                <pre className="text-primary-fixed text-sm leading-relaxed whitespace-pre-wrap">
                  {activeQuestion.prompt}
                </pre>
                {activeQuestion.files && activeQuestion.files.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <div className="text-label-sm text-primary-fixed opacity-60 uppercase tracking-widest mb-1">ATTACHED FILES</div>
                    {activeQuestion.files.map((f) => (
                      <div key={f.id} className="flex items-center justify-between border border-outline-variant px-4 py-2">
                        <div className="flex items-center gap-2">
                          <span className="text-primary-fixed text-label-sm">{f.file_name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            onClick={() => handleDownloadFile(activeQuestion.id, f)}
                            className="border border-primary-fixed text-primary-fixed px-3 py-1 font-bold text-label-sm cursor-crosshair hover:bg-primary-fixed hover:text-on-primary-fixed transition-none"
                          >
                            DOWNLOAD
                          </span>
                          {isAdmin && (
                            <span
                              onClick={() => handleDeleteFile(activeQuestion.id, f)}
                              className="text-error hover:bg-error hover:text-on-error px-2 py-1 cursor-crosshair text-label-sm"
                              title="Delete file"
                            >
                              [X]
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {result && (
                <div className={`mb-4 p-4 border ${result.correct ? 'border-primary-fixed' : 'border-error'}`}>
                  <p className={result.correct ? 'text-primary-fixed' : 'text-error'}>
                    {result.message}
                  </p>
                </div>
              )}

              <div className="mt-auto pt-6 border-t-2 border-primary-fixed-dim">
                <form onSubmit={handleSubmit}>
                  <div className="flex items-center gap-2 group">
                    <label className="font-bold text-primary-fixed" htmlFor="flag-input" style={{ textShadow: '0 0 8px rgba(118,255,101,0.6)' }}>
                      FLAG&gt;
                    </label>
                    <input
                      autoFocus
                      className="bg-transparent border-none outline-none text-primary-fixed font-body-lg flex-1 focus:ring-0 p-0"
                      id="flag-input"
                      placeholder="ENTER_DECRYPTED_STRING..."
                      type="text"
                      value={flag}
                      onChange={(e) => setFlag(e.target.value)}
                    />
                    <span className="inline-block w-[1ch] h-[1.2em] bg-primary-fixed align-middle" style={{ animation: 'blink 1s infinite' }} />
                  </div>
                  <div className="flex justify-between mt-4 text-label-sm opacity-60">
                    <span>[ ENTER: SUBMIT ]</span>
                  </div>
                </form>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-primary-fixed-dim">
            <p>NO CHALLENGES AVAILABLE // AWAITING INTELLIGENCE FEED</p>
          </div>
        )}
      </section>
    </main>
  )
}
