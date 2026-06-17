import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import BootSequence from '../components/BootSequence'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [error, setError] = useState('')
  const { login, register } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      if (isRegister) {
        await register(username, password)
      } else {
        await login(username, password)
      }
      navigate('/challenges')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
    }
  }

  return (
    <div className="relative z-10 min-h-screen flex flex-col justify-between p-margin-mobile md:p-margin-desktop">
      <div className="flex-grow flex flex-col items-center justify-center py-12">
        <BootSequence />

        <div className="w-full max-w-md" style={{ border: '4px double #00e61b', backgroundColor: '#0c0f0c' }}>
          <form className="p-8 flex flex-col gap-6" onSubmit={handleSubmit}>
            <div className="bg-primary-fixed text-background px-4 py-1 font-bold text-center uppercase tracking-[0.2em] -mt-8 -mx-8 mb-4">
              AUTHENTICATION REQUIRED
            </div>

            {error && (
              <div className="bg-error-container text-on-error-container px-4 py-2 text-label-sm text-center">
                {error}
              </div>
            )}

            <div className="group">
              <label className="block font-label-md text-primary-fixed uppercase tracking-widest mb-2" style={{ textShadow: '0 0 8px rgba(118,255,101,0.8), 0 0 12px rgba(118,255,101,0.4)' }}>
                OPERATIVE_ID
              </label>
              <div className="flex items-center border-b-2 border-primary-fixed-dim pb-1 focus-within:border-primary-fixed">
                <span className="text-primary-fixed pr-2">&gt;</span>
                <input
                  className="bg-transparent border-none outline-none text-primary-fixed w-full p-0 font-body-lg placeholder:text-outline-variant focus:ring-0"
                  placeholder="_________"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="group">
              <label className="block font-label-md text-primary-fixed uppercase tracking-widest mb-2" style={{ textShadow: '0 0 8px rgba(118,255,101,0.8), 0 0 12px rgba(118,255,101,0.4)' }}>
                PASSPHRASE
              </label>
              <div className="flex items-center border-b-2 border-primary-fixed-dim pb-1 focus-within:border-primary-fixed">
                <span className="text-primary-fixed pr-2">&gt;</span>
                <input
                  className="bg-transparent border-none outline-none text-primary-fixed w-full p-0 font-body-lg placeholder:text-outline-variant focus:ring-0"
                  placeholder="*********"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full border-2 border-primary-fixed py-3 font-bold text-headline-md uppercase tracking-[0.3em] transition-none hover:bg-primary-fixed hover:text-background"
              style={{ textShadow: '0 0 8px rgba(118,255,101,0.8), 0 0 12px rgba(118,255,101,0.4)' }}
            >
              {isRegister ? 'REGISTER' : 'EXECUTE'}
            </button>
          </form>

          <div className="flex justify-between font-label-sm text-outline-variant px-8 pb-6">
            <span>LEVEL_4_CLEARANCE</span>
            <button
              type="button"
              className="text-primary-fixed-dim underline decoration-dotted underline-offset-4 hover:text-primary-fixed hover:decoration-solid cursor-crosshair transition-none"
              onClick={() => setIsRegister(!isRegister)}
            >
              {isRegister ? 'ALREADY REGISTERED?' : 'NEW OPERATIVE?'}
            </button>
          </div>
        </div>

        <div className="mt-12 text-center font-label-sm text-outline-variant space-y-2">
          <p>KERNEL v.2.04.1984_BETA // CRYPT_ENGINE_ENABLED</p>
          <div className="flex justify-center gap-4">
            <span>[ RAM: 640KB ]</span>
            <span>[ CPU: 8086_CLONE ]</span>
            <span>[ DISK: SECTOR_BAD ]</span>
          </div>
        </div>
      </div>
    </div>
  )
}
