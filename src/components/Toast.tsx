import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useApp } from '../context/AppContext'

export function Toast() {
  const { toast } = useApp()
  if (!toast) return null
  const Icon = toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? AlertCircle : Info
  return (
    <div className={`toast toast-${toast.tone}`} role="status" key={toast.id}>
      <Icon size={19} />
      <span>{toast.message}</span>
      <X size={15} className="toast-x" />
    </div>
  )
}
