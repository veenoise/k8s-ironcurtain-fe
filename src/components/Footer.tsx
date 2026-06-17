export default function Footer() {
  return (
    <footer className="fixed bottom-0 w-full border-t-2 border-primary-fixed-dim bg-surface-container-lowest z-50">
      <div className="flex justify-between items-center w-full px-8 py-1 h-8">
        <div className="font-label-md text-label-md text-error" style={{ textShadow: '0 0 8px rgba(118,255,101,0.6)' }}>
          (C) 1984 KGB SPECIAL OPERATIONS :: UNAUTHORIZED INTERCEPTION PROHIBITED
        </div>
        <div className="flex gap-6 font-label-sm text-label-sm uppercase">
          <a className="text-error opacity-70 hover:text-primary-fixed-dim transition-none" href="#">PROTOCOL_V4</a>
          <a className="text-error opacity-70 hover:text-primary-fixed-dim transition-none" href="#">SYSTEM_LOGS</a>
        </div>
      </div>
    </footer>
  )
}
