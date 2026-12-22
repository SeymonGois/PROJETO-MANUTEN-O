import { CLASSES, CLASSE_ROTULO, type Classe, type Valor } from '../domain/types'
import type { Resultado } from '../engine/calculo'
import { fmt } from '../domain/valor'

export function Selo({ classe }: { classe: Classe }) {
  return (
    <span className={`selo selo-${classe}`} title={CLASSE_ROTULO[classe]}>
      {classe}
    </span>
  )
}

export function ValorTexto({ valor, casas }: { valor: Valor<number | string>; casas?: number }) {
  return (
    <span className="valor">
      <span className={valor.classe === 'EST' ? 'estimado' : ''}>{fmt(valor, casas)}</span> <Selo classe={valor.classe} />
    </span>
  )
}

/** Editor de um valor rastreável: valor, unidade, classe e fonte. */
export function EditorValor({
  rotulo,
  valor,
  texto = false,
  onChange,
}: {
  rotulo: string
  valor: Valor<number | string>
  texto?: boolean
  onChange: (v: Valor<number | string>) => void
}) {
  const setV = (s: string) => {
    if (s.trim() === '') return onChange({ ...valor, v: null, classe: 'PEND' })
    const n = Number(s.replace(',', '.'))
    const v = texto || !Number.isFinite(n) ? s : n
    onChange({ ...valor, v, classe: valor.classe === 'PEND' ? 'INF' : valor.classe })
  }
  return (
    <fieldset className="editor-valor">
      <legend>{rotulo}</legend>
      <input aria-label={`${rotulo} — valor`} className="ev-v" value={valor.v ?? ''} placeholder="pendente" onChange={(e) => setV(e.target.value)} />
      <input aria-label={`${rotulo} — unidade`} className="ev-un" value={valor.un} placeholder="un" onChange={(e) => onChange({ ...valor, un: e.target.value })} />
      <select aria-label={`${rotulo} — classe`} value={valor.classe} onChange={(e) => onChange({ ...valor, classe: e.target.value as Classe })}>
        {CLASSES.map((c) => (
          <option key={c} value={c}>
            {c} · {CLASSE_ROTULO[c]}
          </option>
        ))}
      </select>
      <input aria-label={`${rotulo} — fonte`} className="ev-fonte" value={valor.fonte ?? ''} placeholder="fonte / documento" onChange={(e) => onChange({ ...valor, fonte: e.target.value || undefined })} />
    </fieldset>
  )
}

export function CartaoCalculo({ r }: { r: Resultado }) {
  return (
    <article className="calc">
      <header>
        <h3>{r.titulo}</h3>
        <Selo classe={r.classe} />
      </header>
      <div className="calc-res">
        {r.v === null ? '—' : r.v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} <small>{r.un}</small>
      </div>
      <dl>
        <dt>Fórmula</dt>
        <dd className="mono">{r.formula}</dd>
        <dt>Entradas</dt>
        <dd>
          {r.entradas.map((e) => (
            <div key={e.nome}>
              {e.nome}: <span className="mono">{e.v ?? '—'} {e.un}</span> <Selo classe={e.classe} />
            </div>
          ))}
        </dd>
        {r.premissas.length > 0 && (
          <>
            <dt>Premissas</dt>
            <dd>{r.premissas.join(' ')}</dd>
          </>
        )}
        {r.limitacoes.length > 0 && (
          <>
            <dt>Limitações</dt>
            <dd>{r.limitacoes.join(' ')}</dd>
          </>
        )}
      </dl>
      {r.alertas.length > 0 && (
        <ul className="alertas">
          {r.alertas.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      )}
    </article>
  )
}

type Downloads = { save: (a: { filename: string; data: Blob }) => Promise<unknown> }
type ClaudeRT = { use: (n: string) => Promise<unknown> }

/** Baixa um arquivo. Dentro do Claude usa a capacidade "downloads"; fora dele, um link comum. */
export async function baixar(blob: Blob, nome: string): Promise<boolean> {
  const rt = (window as unknown as { claude?: ClaudeRT }).claude
  if (rt?.use) {
    try {
      const d = (await rt.use('downloads')) as Downloads | null
      if (!d) return false
      await d.save({ filename: nome, data: blob })
      return true
    } catch {
      return false
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return true
}
