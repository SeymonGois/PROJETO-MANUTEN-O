import { create } from 'zustand'

/** Confirmação e aviso dentro da página (alert/confirm do navegador não funcionam em frames isolados). */
interface D {
  msg: string | null
  confirmar: boolean
  resolver: ((ok: boolean) => void) | null
  abrir: (msg: string, confirmar: boolean) => Promise<boolean>
  fechar: (ok: boolean) => void
}
const useDialogo = create<D>((set, get) => ({
  msg: null,
  confirmar: true,
  resolver: null,
  abrir: (msg, confirmar) => new Promise((r) => set({ msg, confirmar, resolver: r })),
  fechar: (ok) => {
    get().resolver?.(ok)
    set({ msg: null, resolver: null })
  },
}))

export const perguntar = (msg: string) => useDialogo.getState().abrir(msg, true)
export const avisar = (msg: string) => useDialogo.getState().abrir(msg, false).then(() => undefined)

export function Dialogo() {
  const { msg, confirmar, fechar } = useDialogo()
  if (!msg) return null
  return (
    <div className="dlg-fundo" onKeyDown={(e) => e.key === 'Escape' && fechar(false)}>
      <div className="dlg" role="alertdialog" aria-modal="true" aria-label="Confirmação">
        <p>{msg}</p>
        <div className="acoes">
          {confirmar && <button onClick={() => fechar(false)}>Cancelar</button>}
          <button className="primario" autoFocus onClick={() => fechar(true)}>
            {confirmar ? 'Confirmar' : 'OK'}
          </button>
        </div>
      </div>
    </div>
  )
}
