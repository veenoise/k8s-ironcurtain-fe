import { useState, useEffect } from 'react'
import { scoreboardApi, type ScoreboardEntry } from '../services/api'

export default function Scoreboard() {
  const [entries, setEntries] = useState<ScoreboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    scoreboardApi.get()
      .then(setEntries)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="min-h-screen pt-12 pb-24 px-margin-mobile md:px-margin-desktop max-w-6xl mx-auto">
      <div className="mb-8 border-l-4 border-primary-fixed-dim pl-6 py-4">
        <h1 className="font-headline-lg text-headline-lg text-primary-fixed-dim uppercase mb-2" style={{ textShadow: '0 0 8px rgba(118,255,101,0.6)' }}>
          Intel Ledger: Active Operatives
        </h1>
        <p className="font-label-md text-on-surface-variant opacity-70">
          DATE: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()} | CLASSIFICATION: TOP SECRET // ULTRA-VIOLET<br />
          SOURCE: SIGNAL_INT_VOLGA_9 | DECRYPTION_METHOD: AES-TERMINAL-X
        </p>
      </div>

      <div className="bg-surface-container-low border-2 border-primary-fixed-dim p-4 md:p-8 font-mono leading-tight overflow-x-auto">
        {loading ? (
          <p className="text-primary-fixed-dim">REQUESTING DATA FROM CENTRAL SCOREBOARD...</p>
        ) : (
          <>
            <div className="text-primary-fixed-dim mb-4">
              [SYSTEM]: REQUESTING DATA FROM CENTRAL SCOREBOARD...<br />
              [SYSTEM]: ACCESS GRANTED. OUTPUTTING DATA STREAM...
            </div>

            <pre className="text-primary-fixed" style={{ opacity: 0.8, textShadow: '0 0 8px rgba(118,255,101,0.6)' }}>
              {`+------+-----------------------+-------------+`}
              <br />
              {`| RANK | OPERATIVE_ID          | INTEL_POINTS |`}
              <br />
              {`+------+-----------------------+-------------+`}
              <br />
              {entries.map((entry) => {
                const rank = String(entry.rank).padStart(2, '0')
                const name = entry.username.padEnd(21, ' ')
                const score = String(entry.score).padStart(11, ' ')
                return (
                  <span key={entry.rank}>
                    {`| ${rank}   | ${name}| ${score} |`}
                    <br />
                  </span>
                )
              })}
              {`+------+-----------------------+-------------+`}
            </pre>
          </>
        )}

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-outline-variant p-4">
            <div className="bg-primary-fixed text-on-primary-fixed font-bold px-2 py-1 mb-3 text-label-md">GLOBAL_RANKING</div>
            <div className="text-body-md">
              * TOTAL_ASSETS: 4,092<br />
              * ACTIVE_OPS: 1,102<br />
              * EXFILTRATED: 284
            </div>
          </div>
          <div className="border border-outline-variant p-4">
            <div className="bg-primary-fixed text-on-primary-fixed font-bold px-2 py-1 mb-3 text-label-md">SESSION_DIAGNOSTICS</div>
            <div className="text-body-md">
              * UPTIME: 04:22:11<br />
              * PKTS_SENT: 9.2MB<br />
              * ENCRYPTION: 1024-BIT
            </div>
          </div>
          <div className="border border-outline-variant p-4 flex flex-col justify-between">
            <div className="bg-secondary-container text-on-secondary-container font-bold px-2 py-1 mb-3 text-label-md uppercase">Command_Input</div>
            <div className="flex items-center text-primary-fixed">
              <span className="mr-2">&gt;</span>
              <span className="text-on-background opacity-60">RUN_REPORT --ALL</span>
              <span className="inline-block w-[1ch] h-[1.2em] bg-current align-middle ml-1" style={{ animation: 'blink 1s step-end infinite' }} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="relative group">
          <div className="absolute inset-0 bg-primary-fixed opacity-5 group-hover:opacity-10 transition-opacity" />
          <div className="border-2 border-primary-fixed-dim p-6 relative">
            <h3 className="font-headline-md text-primary-fixed mb-4">OP: SOKOLOV_X88</h3>
            <p className="text-on-surface-variant mb-4">Confirmed sightings in Section-7. Operative has demonstrated extreme proficiency in cryptographic interception and physical infiltration. Highest Intel yield in 1984.</p>
            <div className="flex gap-2">
              <span className="border border-primary-fixed-dim px-2 py-0.5 text-label-sm">[ CLASS: ELITE ]</span>
              <span className="border border-primary-fixed-dim px-2 py-0.5 text-label-sm">[ RISK: HIGH ]</span>
            </div>
          </div>
        </div>
        <div className="relative group">
          <div className="absolute inset-0 bg-error opacity-5 group-hover:opacity-10 transition-opacity" />
          <div className="border-2 border-error p-6 relative">
            <h3 className="font-headline-md text-error mb-4">PROTOCOL_NOTICE_404</h3>
            <p className="text-on-surface-variant mb-4">Any unauthorized attempt to manipulate Scoreboard variables will result in immediate termination of the node connection. No appeals will be processed.</p>
            <div className="flex gap-2">
              <span className="bg-error text-on-error px-2 py-0.5 text-label-sm">[ UNAUTHORIZED_ACCESS_FORBIDDEN ]</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
