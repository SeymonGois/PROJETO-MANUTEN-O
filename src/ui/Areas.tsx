import type { Valor } from '../domain/types'
import { useProjeto } from '../store/projeto'
import { EditorValor } from './comuns'

export function Areas() {
  const { projeto, atualizarCampoEdificacao } = useProjeto()
  return (
    <section className="modulo">
      <header className="mod-h">
        <div>
          <p className="eyebrow">Levantamento</p>
          <h1>Áreas e terreno</h1>
        </div>
      </header>
      <p className="nota">Não inventar dimensões: campos vazios ficam como PEND até o levantamento de campo ou a leitura do DWG.</p>
      <div className="cards-ed">
        {projeto.edificacoes.map((ed) => (
          <article key={ed.id} className="card-ed">
            <h2>{ed.nome}</h2>
            {ed.campos.map((c) => (
              <EditorValor
                key={c.chave}
                rotulo={c.rotulo}
                texto={typeof c.valor.v === 'string' || ['restricoes', 'acessos', 'circulacao', 'local', 'distancias', 'envelope'].includes(c.chave)}
                valor={c.valor as Valor<number | string>}
                onChange={(v) => atualizarCampoEdificacao(ed.id, c.chave, v)}
              />
            ))}
          </article>
        ))}
      </div>
    </section>
  )
}
