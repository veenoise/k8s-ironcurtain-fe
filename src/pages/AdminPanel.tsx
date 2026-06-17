import { useState, useEffect, type FormEvent } from 'react'
import Swal from 'sweetalert2'
import { adminApi, challengesApi, type Challenge, type Question, type QuestionFile } from '../services/api'

type Tab = 'challenge' | 'question' | 'updateChallenge' | 'updateQuestion'

export default function AdminPanel() {
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>('challenge')

  // --- Create Challenge ---
  const [name, setName] = useState('')
  const [codename, setCodename] = useState('')
  const [description, setDescription] = useState('')
  const [storyOrder, setStoryOrder] = useState('')

  // --- Create Question ---
  const [cqChallengeId, setCqChallengeId] = useState('')
  const [cqTitle, setCqTitle] = useState('')
  const [cqPrompt, setCqPrompt] = useState('')
  const [cqPoints, setCqPoints] = useState('')
  const [cqFlag, setCqFlag] = useState('')
  const [cqFiles, setCqFiles] = useState<File[]>([])

  // --- Update Challenge ---
  const [ucChallengeId, setUcChallengeId] = useState('')
  const [ucName, setUcName] = useState('')
  const [ucCodename, setUcCodename] = useState('')
  const [ucDescription, setUcDescription] = useState('')
  const [ucStoryOrder, setUcStoryOrder] = useState('')

  // --- Update Question ---
  const [uqChallengeId, setUqChallengeId] = useState('')
  const [uqQuestionId, setUqQuestionId] = useState('')
  const [uqTitle, setUqTitle] = useState('')
  const [uqPrompt, setUqPrompt] = useState('')
  const [uqPoints, setUqPoints] = useState('')
  const [uqFlag, setUqFlag] = useState('')
  const [uqFiles, setUqFiles] = useState<File[]>([])
  const [uqExistingFiles, setUqExistingFiles] = useState<QuestionFile[]>([])
  const [uqFilesToDelete, setUqFilesToDelete] = useState<string[]>([])

  useEffect(() => {
    challengesApi.list()
      .then((data) => {
        setChallenges(data)
        if (data.length > 0) {
          setCqChallengeId(data[0].id)
          const c = data[0]
          setUcChallengeId(c.id)
          setUcName(c.name)
          setUcCodename(c.codename)
          setUcDescription(c.description)
          setUcStoryOrder(String(c.story_order))
          setUqChallengeId(c.id)
          if (c.questions.length > 0) {
            const q = c.questions[0]
            setUqQuestionId(q.id)
            setUqTitle(q.title)
            setUqPrompt(q.prompt)
            setUqPoints(String(q.points))
            setUqExistingFiles(q.files || [])
            setUqFilesToDelete([])
          }
        }
      })
      .catch(console.error)
  }, [])

  function getSelectedChallengeQuestions(): Question[] {
    const c = challenges.find((x) => x.id === uqChallengeId)
    return c?.questions ?? []
  }

  function handleSelectChallengeForUpdate(id: string) {
    setUcChallengeId(id)
    const c = challenges.find((x) => x.id === id)
    if (c) {
      setUcName(c.name)
      setUcCodename(c.codename)
      setUcDescription(c.description)
      setUcStoryOrder(String(c.story_order))
    }
  }

  function handleSelectChallengeForUq(id: string) {
    setUqChallengeId(id)
    const c = challenges.find((x) => x.id === id)
    if (c && c.questions.length > 0) {
      handleSelectQuestion(c.questions[0].id)
    } else {
      setUqQuestionId('')
      setUqTitle(''); setUqPrompt(''); setUqPoints(''); setUqFlag(''); setUqFiles([]); setUqExistingFiles([]); setUqFilesToDelete([])
    }
  }

  function handleSelectQuestion(id: string) {
    setUqQuestionId(id)
    const allQs = challenges.flatMap((c) => c.questions)
    const q = allQs.find((x) => x.id === id)
    if (q) {
      setUqTitle(q.title)
      setUqPrompt(q.prompt)
      setUqPoints(String(q.points))
      setUqFlag('')
      setUqFiles([])
      setUqExistingFiles(q.files || [])
      setUqFilesToDelete([])
    }
  }

  // --- Handlers ---

  async function handleCreateChallenge(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)
    try {
      const created = await adminApi.createChallenge({ name, codename, description, story_order: parseInt(storyOrder, 10) })
      setSuccess(`Challenge "${created.name}" deployed successfully.`)
      setName(''); setCodename(''); setDescription(''); setStoryOrder('')
      setChallenges(await challengesApi.list())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create challenge')
    } finally { setSubmitting(false) }
  }

  async function handleCreateQuestion(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)
    try {
      const created = await adminApi.createQuestion({
        title: cqTitle, prompt: cqPrompt, points: parseInt(cqPoints, 10),
        flag: cqFlag, challenge_id: cqChallengeId, files: cqFiles.length > 0 ? cqFiles : undefined,
      })
      setSuccess(`Question "${created.title}" planted successfully.`)
      setCqTitle(''); setCqPrompt(''); setCqPoints(''); setCqFlag(''); setCqFiles([])
      setChallenges(await challengesApi.list())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create question')
    } finally { setSubmitting(false) }
  }

  async function handleUpdateChallenge(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)
    try {
      const payload: Record<string, unknown> = {}
      if (ucName) payload.name = ucName
      if (ucCodename) payload.codename = ucCodename
      if (ucDescription) payload.description = ucDescription
      if (ucStoryOrder) payload.story_order = parseInt(ucStoryOrder, 10)
      const updated = await adminApi.updateChallenge(ucChallengeId, payload)
      setSuccess(`Challenge "${updated.name}" updated.`)
      setChallenges(await challengesApi.list())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update challenge')
    } finally { setSubmitting(false) }
  }

  async function handleUpdateQuestion(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)
    try {
      const payload: Record<string, unknown> = {}
      if (uqTitle) payload.title = uqTitle
      if (uqPrompt) payload.prompt = uqPrompt
      if (uqPoints) payload.points = parseInt(uqPoints, 10)
      if (uqFlag) payload.flag = uqFlag
      if (uqFiles.length > 0) payload.files = uqFiles
      const updated = await adminApi.updateQuestion(uqQuestionId, payload as any)
      for (const fid of uqFilesToDelete) {
        await adminApi.deleteQuestionFile(uqQuestionId, fid)
      }
      setSuccess(`Question "${updated.title}" updated.`)
      setUqFlag(''); setUqFiles([]); setUqFilesToDelete([])
      const fresh = await challengesApi.list()
      setChallenges(fresh)
      const allQs = fresh.flatMap((c) => c.questions)
      const q = allQs.find((x) => x.id === uqQuestionId)
      setUqExistingFiles(q?.files || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update question')
    } finally { setSubmitting(false) }
  }

  async function handleDeleteFile(file: QuestionFile) {
    const { isConfirmed } = await Swal.fire({
      title: 'MARK FOR DELETION',
      text: `Remove "${file.file_name}" from question?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'REMOVE',
      cancelButtonText: 'KEEP',
      background: '#111411',
      color: '#76ff65',
      confirmButtonColor: '#ff4444',
      cancelButtonColor: '#444444',
    })
    if (!isConfirmed) return
    setUqFilesToDelete((prev) => [...prev, file.id])
    setUqExistingFiles((prev) => prev.filter((f) => f.id !== file.id))
  }

  function clearMessages() { setError(''); setSuccess('') }

  const selectClass = 'w-full bg-black/60 border border-outline-variant p-3 text-primary-fixed font-body-md focus:outline-none focus:border-primary-fixed'
  const inputClass = 'w-full bg-black/60 border border-outline-variant p-3 text-primary-fixed font-body-md focus:outline-none focus:border-primary-fixed'
  const textareaClass = 'w-full bg-black/60 border border-outline-variant p-3 text-primary-fixed font-body-md focus:outline-none focus:border-primary-fixed resize-y'

  const tabConfig: { key: Tab; label: string; activeStyle: string; inactiveStyle: string }[] = [
    { key: 'challenge', label: '[ DEPLOY CHALLENGE ]',
      activeStyle: 'bg-error text-on-error',
      inactiveStyle: 'text-error border border-outline-variant border-b-0 hover:bg-error hover:text-on-error' },
    { key: 'question', label: '[ PLANT QUESTION ]',
      activeStyle: 'bg-secondary text-on-secondary',
      inactiveStyle: 'text-secondary border border-outline-variant border-b-0 hover:bg-secondary hover:text-on-secondary' },
    { key: 'updateChallenge', label: '[ UPDATE CHALLENGE ]',
      activeStyle: 'bg-primary-fixed text-on-primary-fixed',
      inactiveStyle: 'text-primary-fixed border border-outline-variant border-b-0 hover:bg-primary-fixed hover:text-on-primary-fixed' },
    { key: 'updateQuestion', label: '[ UPDATE QUESTION ]',
      activeStyle: 'bg-secondary-container text-on-secondary-container',
      inactiveStyle: 'text-secondary-container border border-outline-variant border-b-0 hover:bg-secondary-container hover:text-on-secondary-container' },
  ]

  return (
    <main className="min-h-screen pt-12 pb-24 px-margin-mobile md:px-margin-desktop max-w-6xl mx-auto">
      <div className="mb-8 border-l-4 border-error pl-6 py-4">
        <h1 className="font-headline-lg text-headline-lg text-error uppercase" style={{ textShadow: '0 0 8px rgba(255,68,68,0.6)' }}>
          ADMIN CONTROL PANEL
        </h1>
        <p className="font-label-md text-on-surface-variant opacity-70">
          CLASSIFICATION: EYES_ONLY // COMMAND_AUTHORITY_LEVEL_5
        </p>
      </div>

      {error && <div className="border border-error p-4 mb-6"><p className="text-error font-bold">ERROR: {error}</p></div>}
      {success && <div className="border border-primary-fixed p-4 mb-6"><p className="text-primary-fixed font-bold">{success}</p></div>}

      {/* Tab navigation */}
      <div className="flex flex-wrap gap-1 mb-8 border-b-2 border-outline-variant">
        {tabConfig.map((t) => (
          <button
            key={t.key}
            onClick={() => { setActiveTab(t.key); clearMessages() }}
            className={`px-4 py-3 font-bold uppercase tracking-widest text-label-sm cursor-crosshair transition-none ${
              activeTab === t.key ? t.activeStyle : t.inactiveStyle
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ========== CREATE CHALLENGE ========== */}
      {activeTab === 'challenge' && (
        <form onSubmit={handleCreateChallenge} className="space-y-6">
          <div className="border border-outline-variant p-6 space-y-6">
            <div className="flex items-center gap-2 text-primary-fixed-dim mb-2">
              <span className="inline-block w-2 h-2 bg-error rounded-full animate-pulse" />
              <span className="text-label-sm uppercase tracking-widest">New Mission Parameters</span>
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Challenge Name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="e.g., Operation Mincemeat" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Codename</label>
                <input required value={codename} onChange={(e) => setCodename(e.target.value)} className={inputClass} placeholder="OPERATION_MINCE_MEAT" />
              </div>
              <div>
                <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Story Order</label>
                <input required type="number" value={storyOrder} onChange={(e) => setStoryOrder(e.target.value)} className={inputClass} placeholder="1" />
              </div>
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Description</label>
              <textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className={textareaClass} placeholder="Narrative brief for the operation..." />
            </div>
          </div>
          <button type="submit" disabled={submitting} className="bg-error text-on-error font-bold px-8 py-3 uppercase tracking-widest cursor-crosshair hover:opacity-90 transition-none disabled:opacity-50">
            {submitting ? 'DEPLOYING...' : 'DEPLOY CHALLENGE'}
          </button>
        </form>
      )}

      {/* ========== CREATE QUESTION ========== */}
      {activeTab === 'question' && (
        <form onSubmit={handleCreateQuestion} className="space-y-6">
          <div className="border border-outline-variant p-6 space-y-6">
            <div className="flex items-center gap-2 text-primary-fixed-dim mb-2">
              <span className="inline-block w-2 h-2 bg-secondary rounded-full animate-pulse" />
              <span className="text-label-sm uppercase tracking-widest">Intelligence Payload</span>
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Target Challenge</label>
              <select required value={cqChallengeId} onChange={(e) => setCqChallengeId(e.target.value)} className={selectClass}>
                <option value="" disabled>SELECT_CHALLENGE...</option>
                {challenges.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.codename})</option>)}
              </select>
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Question Title</label>
              <input required value={cqTitle} onChange={(e) => setCqTitle(e.target.value)} className={inputClass} placeholder="e.g., SIGINT Intercept Alpha" />
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Prompt</label>
              <textarea required value={cqPrompt} onChange={(e) => setCqPrompt(e.target.value)} rows={4} className={textareaClass} placeholder="The encrypted message reads..." />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Points</label>
                <input required type="number" value={cqPoints} onChange={(e) => setCqPoints(e.target.value)} className={inputClass} placeholder="100" />
              </div>
              <div>
                <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Flag (plaintext)</label>
                <input required value={cqFlag} onChange={(e) => setCqFlag(e.target.value)} className={inputClass} placeholder="flag{...}" />
              </div>
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Attach Files (optional)</label>
              <input type="file" multiple onChange={(e) => setCqFiles(Array.from(e.target.files || []))} className="w-full text-primary-fixed-dim file:mr-4 file:py-2 file:px-4 file:border file:border-primary-fixed-dim file:bg-transparent file:text-primary-fixed file:cursor-crosshair file:font-bold file:text-label-sm" />
              <p className="text-label-sm text-primary-fixed-dim mt-1 opacity-60">Accepted: binary, images, pcap, etc. Multiple files allowed.</p>
              {cqFiles.length > 0 && (
                <div className="mt-2 space-y-1">
                  {cqFiles.map((f, i) => <p key={i} className="text-label-sm text-primary-fixed">SELECTED: {f.name} ({(f.size / 1024).toFixed(1)} KB)</p>)}
                </div>
              )}
            </div>
          </div>
          <button type="submit" disabled={submitting} className="bg-secondary text-on-secondary font-bold px-8 py-3 uppercase tracking-widest cursor-crosshair hover:opacity-90 transition-none disabled:opacity-50">
            {submitting ? 'PLANTING...' : 'PLANT QUESTION'}
          </button>
        </form>
      )}

      {/* ========== UPDATE CHALLENGE ========== */}
      {activeTab === 'updateChallenge' && (
        <form onSubmit={handleUpdateChallenge} className="space-y-6">
          <div className="border border-outline-variant p-6 space-y-6">
            <div className="flex items-center gap-2 text-primary-fixed-dim mb-2">
              <span className="inline-block w-2 h-2 bg-primary-fixed rounded-full animate-pulse" />
              <span className="text-label-sm uppercase tracking-widest">Modify Operation (all fields optional)</span>
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Select Challenge</label>
              <select value={ucChallengeId} onChange={(e) => handleSelectChallengeForUpdate(e.target.value)} className={selectClass}>
                <option value="" disabled>SELECT_CHALLENGE...</option>
                {challenges.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.codename})</option>)}
              </select>
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Name</label>
              <input value={ucName} onChange={(e) => setUcName(e.target.value)} className={inputClass} placeholder="Leave empty to keep current" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Codename</label>
                <input value={ucCodename} onChange={(e) => setUcCodename(e.target.value)} className={inputClass} placeholder="Leave empty to keep current" />
              </div>
              <div>
                <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Story Order</label>
                <input type="number" value={ucStoryOrder} onChange={(e) => setUcStoryOrder(e.target.value)} className={inputClass} placeholder="Leave empty to keep current" />
              </div>
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Description</label>
              <textarea value={ucDescription} onChange={(e) => setUcDescription(e.target.value)} rows={4} className={textareaClass} placeholder="Leave empty to keep current" />
            </div>
          </div>
          <button type="submit" disabled={submitting} className="bg-primary-fixed text-on-primary-fixed font-bold px-8 py-3 uppercase tracking-widest cursor-crosshair hover:opacity-90 transition-none disabled:opacity-50">
            {submitting ? 'UPDATING...' : 'UPDATE CHALLENGE'}
          </button>
        </form>
      )}

      {/* ========== UPDATE QUESTION ========== */}
      {activeTab === 'updateQuestion' && (
        <form onSubmit={handleUpdateQuestion} className="space-y-6">
          <div className="border border-outline-variant p-6 space-y-6">
            <div className="flex items-center gap-2 text-primary-fixed-dim mb-2">
              <span className="inline-block w-2 h-2 bg-secondary-container rounded-full animate-pulse" />
              <span className="text-label-sm uppercase tracking-widest">Modify Payload (all fields optional)</span>
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Select Challenge</label>
              <select value={uqChallengeId} onChange={(e) => handleSelectChallengeForUq(e.target.value)} className={selectClass}>
                <option value="" disabled>SELECT_CHALLENGE...</option>
                {challenges.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.codename})</option>)}
              </select>
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Select Question</label>
              <select value={uqQuestionId} onChange={(e) => handleSelectQuestion(e.target.value)} className={selectClass}>
                <option value="" disabled>SELECT_QUESTION...</option>
                {getSelectedChallengeQuestions().map((q) => <option key={q.id} value={q.id}>{q.title} ({q.points} pts)</option>)}
              </select>
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Title</label>
              <input value={uqTitle} onChange={(e) => setUqTitle(e.target.value)} className={inputClass} placeholder="Leave empty to keep current" />
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Prompt</label>
              <textarea value={uqPrompt} onChange={(e) => setUqPrompt(e.target.value)} rows={4} className={textareaClass} placeholder="Leave empty to keep current" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Points</label>
                <input type="number" value={uqPoints} onChange={(e) => setUqPoints(e.target.value)} className={inputClass} placeholder="Leave empty to keep current" />
              </div>
              <div>
                <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">New Flag (optional)</label>
                <input value={uqFlag} onChange={(e) => setUqFlag(e.target.value)} className={inputClass} placeholder="Only if replacing flag" />
              </div>
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Existing Files</label>
              {uqExistingFiles.length === 0 ? (
                <p className="text-label-sm text-primary-fixed-dim opacity-60">No files attached.</p>
              ) : (
                <div className="space-y-1">
                  {uqExistingFiles.map((f) => (
                    <div key={f.id} className="flex items-center justify-between border border-outline-variant px-3 py-1">
                      <span className="text-label-sm text-primary-fixed">{f.file_name}</span>
                      <span
                        onClick={() => handleDeleteFile(f)}
                        className="text-error hover:bg-error hover:text-on-error px-1 cursor-crosshair text-label-sm"
                      >
                        [X]
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="block font-bold text-primary-fixed mb-2 text-label-md uppercase tracking-widest">Append New Files (optional)</label>
              <input type="file" multiple onChange={(e) => setUqFiles(Array.from(e.target.files || []))} className="w-full text-primary-fixed-dim file:mr-4 file:py-2 file:px-4 file:border file:border-primary-fixed-dim file:bg-transparent file:text-primary-fixed file:cursor-crosshair file:font-bold file:text-label-sm" />
              <p className="text-label-sm text-primary-fixed-dim mt-1 opacity-60">Selecting files appends them to existing ones.</p>
              {uqFiles.length > 0 && (
                <div className="mt-2 space-y-1">
                  {uqFiles.map((f, i) => <p key={i} className="text-label-sm text-primary-fixed">SELECTED: {f.name} ({(f.size / 1024).toFixed(1)} KB)</p>)}
                </div>
              )}
            </div>
          </div>
          <button type="submit" disabled={submitting} className="bg-secondary-container text-on-secondary-container font-bold px-8 py-3 uppercase tracking-widest cursor-crosshair hover:opacity-90 transition-none disabled:opacity-50">
            {submitting ? 'UPDATING...' : 'UPDATE QUESTION'}
          </button>
        </form>
      )}

      {/* Existing Challenges */}
      <div className="mt-12 border border-outline-variant">
        <div className="bg-surface-container-high p-3 border-b border-outline-variant">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-primary-fixed rounded-full animate-pulse" />
            <span className="text-label-sm text-primary-fixed uppercase tracking-widest font-bold">Deployed Operations ({challenges.length})</span>
          </div>
        </div>
        <div className="divide-y divide-outline-variant">
          {challenges.length === 0 ? (
            <div className="p-6 text-center text-primary-fixed-dim opacity-60">NO ACTIVE OPERATIONS // AWAITING DEPLOYMENT</div>
          ) : (
            challenges.map((c) => (
              <div key={c.id} className="p-4 hover:bg-surface-container-low transition-none">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <span className="text-primary-fixed font-bold truncate block" title={c.name}>{c.name}</span>
                      <span className="text-primary-fixed-dim ml-3 text-label-sm">{c.codename}</span>
                    </div>
                  <div className="text-label-sm text-primary-fixed-dim">QUESTIONS: {c.questions.length} | ORDER: {c.story_order}</div>
                </div>
                {c.questions.length > 0 && (
                  <div className="mt-2 ml-4 space-y-1">
                    {c.questions.map((q) => (
                      <div key={q.id} className="text-label-sm text-primary-fixed-dim opacity-70 flex items-center gap-2">
                        <span className="text-primary-fixed shrink-0">&gt;</span>
                        <span className="truncate" title={q.title}>{q.title}</span>
                        <span className="text-secondary">({q.points} pts)</span>
                        {q.files && q.files.length > 0 && <span className="text-primary-fixed">[{q.files.length}F]</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="mt-8 border border-outline-variant p-4">
        <div className="flex items-center gap-2 text-primary-fixed-dim">
          <span className="inline-block w-2 h-2 bg-error rounded-full animate-pulse" />
          <span className="text-label-sm uppercase tracking-widest">ACCESS_LOG [{new Date().toISOString()}]</span>
        </div>
        <pre className="text-label-sm text-primary-fixed-dim leading-relaxed mt-2 opacity-70">ADMIN_AUTH: GRANTED | ACCESS_LEVEL: ROOT_PRIVILEGES | SESSION: ENCRYPTED</pre>
      </div>
    </main>
  )
}
