import { useMemo, useRef, useState } from 'react'
import { CAMPOS_VALOR, type Criticidade, type Disciplina, type Equipamento, type Regime, type TipoEquipamento, type Valor } from '../domain/types'
import { equipamentoVazio } from '../domain/seed'
import { useProjeto } from '../store/projeto'
import { baixar, EditorValor, Selo, ValorTexto } from './comuns'
import { perguntar } from './dialogo'

const TIPOS: TipoEquipamento[] = ['Compressor parafuso', 'Compressor alternativo', 'Condensador evaporativo', 'Bomba de amônia', 'Reservatório de líquido', 'Separador de líquido', 'Skid de água gelada', 'Transformador', 'Outro']
const REGIMES: Regime[] = ['-10 °C', '-35 °C', 'Flexível', 'Água gelada', 'N/A']
const DISC: Disciplina[] = ['Refrigeração', 'Elétrica', 'Mecânica', 'Civil']

const pendentes = (e: Equipamento) => CAMPOS_VALOR.filter(([k]) => e[k].classe === 'PEND').length

export function Inventario() {
  const { projeto, atualizarEquipamento, atualizarValor, adicionarEquipamento, removerEquipamento, substituirEquipamentos } = useProjeto()
  const [sel, setSel] = useState<string | null>(null)
  const [busca, setBusca] = useState('')
  const [disc, setDisc] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const arq = useRef<HTMLInputElement>(null)

  const lista = useMemo(() => {
    const q = busca.toLowerCase()
    return projeto.equipamentos.filter(
      (e) => (!disc || e.disciplina === disc) && (!q || [e.tag, e.descricao, e.fabricante.v, e.modelo.v, e.localAtual].join(' ').toLowerCase().includes(q)),
    )
  }, [projeto.equipamentos, busca, disc])
  const atual = projeto.equipamentos.find((e) => e.id === sel) ?? null

  async function exportar() {
    const { exportarInventario } = await import('../io/excel')
    const ok = await baixar(await exportarInventario(projeto.equipamentos), `inventario-pole-${new Date().toLocaleDateString('sv')}.xlsx`)
    if (!ok) setMsg('O download não foi liberado nesta visualização.')
  }
  async function importar(f: File) {
    try {
      const { importarInventario } = await import('../io/excel')
      const r = await importarInventario(await f.arrayBuffer(), projeto.equipamentos)
      if (!r.equipamentos.length) throw new Error('Nenhuma linha com TAG encontrada.')
      if (!(await perguntar(`Substituir o inventário atual (${projeto.equipamentos.length} itens) por ${r.equipamentos.length} itens da planilha?`))) return
      substituirEquipamentos(r.equipamentos)
      setMsg(`${r.equipamentos.length} equipamentos importados.${r.avisos.length ? ' Avisos: ' + r.avisos.join(' ') : ''}`)
    } catch (e) {
      setMsg(`Importação recusada: ${(e as Error).message}`)
    }
  }
  function novo() {
    const e = equipamentoVazio()
    adicionarEquipamento(e)
    setSel(e.id)
  }

  return (
    <section className="modulo">
      <header className="mod-h">
        <div>
          <p className="eyebrow">Módulo 02</p>
          <h1>Inventário técnico</h1>
        </div>
        <div className="acoes">
          <button onClick={novo}>+ Equipamento</button>
          <button onClick={exportar}>Exportar Excel</button>
          <button onClick={() => arq.current?.click()}>Importar Excel</button>
          <input ref={arq} type="file" accept=".xlsx" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) importar(f) }} />
        </div>
      </header>
      {msg && (
        <p className="aviso" role="status">
          {msg} <button className="link" onClick={() => setMsg(null)}>fechar</button>
        </p>
      )}
      <div className="filtros">
        <input type="search" placeholder="Buscar TAG, fabricante, local…" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar" />
        <select value={disc} onChange={(e) => setDisc(e.target.value)} aria-label="Disciplina">
          <option value="">Todas as disciplinas</option>
          {DISC.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <span className="contagem">{lista.length} de {projeto.equipamentos.length}</span>
      </div>
      <div className={`inv ${atual ? 'com-painel' : ''}`}>
        <div className="tabela-wrap">
          <table className="tabela">
            <thead>
              <tr>
                <th>TAG</th>
                <th>Tipo</th>
                <th>Fabricante / modelo</th>
                <th>Regime</th>
                <th className="num">Potência</th>
                <th className="num">Capacidade</th>
                <th>Local atual</th>
                <th>Crit.</th>
                <th className="num">Pend.</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((e) => (
                <tr key={e.id} className={e.id === sel ? 'sel' : ''} onClick={() => setSel(e.id)} tabIndex={0} onKeyDown={(k) => k.key === 'Enter' && setSel(e.id)}>
                  <td className="mono tag">{e.tag}</td>
                  <td>{e.tipo}</td>
                  <td>
                    {e.fabricante.v ?? '—'} {e.modelo.v ? `· ${e.modelo.v}` : ''}
                  </td>
                  <td>
                    {e.regime}
                    {e.regimeEditavel ? ' ⇄' : ''}
                  </td>
                  <td className="num">
                    <ValorTexto valor={e.potencia} />
                  </td>
                  <td className="num">
                    <ValorTexto valor={e.capacidade} casas={0} />
                  </td>
                  <td>{e.localAtual || '—'}</td>
                  <td>{e.criticidade || '—'}</td>
                  <td className="num">{pendentes(e) || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {atual && (
          <aside className="painel" aria-label={`Editar ${atual.tag}`}>
            <header>
              <h2 className="mono">{atual.tag}</h2>
              <button className="link" onClick={() => setSel(null)}>fechar</button>
            </header>
            <div className="grade2">
              <label>
                TAG
                <input value={atual.tag} onChange={(e) => atualizarEquipamento(atual.id, { tag: e.target.value })} />
              </label>
              <label>
                Descrição
                <input value={atual.descricao} onChange={(e) => atualizarEquipamento(atual.id, { descricao: e.target.value })} />
              </label>
              <label>
                Tipo
                <select value={atual.tipo} onChange={(e) => atualizarEquipamento(atual.id, { tipo: e.target.value as TipoEquipamento })}>
                  {TIPOS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                Disciplina
                <select value={atual.disciplina} onChange={(e) => atualizarEquipamento(atual.id, { disciplina: e.target.value as Disciplina })}>
                  {DISC.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                Regime / circuito
                <select value={atual.regime} onChange={(e) => atualizarEquipamento(atual.id, { regime: e.target.value as Regime })}>
                  {REGIMES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="check">
                <input type="checkbox" checked={atual.regimeEditavel} onChange={(e) => atualizarEquipamento(atual.id, { regimeEditavel: e.target.checked })} />
                Pode atender aos dois regimes
              </label>
              <label>
                Criticidade
                <select value={atual.criticidade} onChange={(e) => atualizarEquipamento(atual.id, { criticidade: e.target.value as Criticidade })}>
                  {['', 'A', 'B', 'C'].map((t) => (
                    <option key={t} value={t}>
                      {t || '—'}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Condição operacional
                <input value={atual.condicao} onChange={(e) => atualizarEquipamento(atual.id, { condicao: e.target.value })} />
              </label>
              <label>
                Localização atual
                <input value={atual.localAtual} onChange={(e) => atualizarEquipamento(atual.id, { localAtual: e.target.value })} />
              </label>
              <label>
                Localização proposta
                <input value={atual.localProposto} onChange={(e) => atualizarEquipamento(atual.id, { localProposto: e.target.value })} />
              </label>
            </div>
            <h3>Dados técnicos rastreáveis</h3>
            {CAMPOS_VALOR.map(([k, r]) => (
              <EditorValor
                key={k}
                rotulo={r}
                texto={k === 'fabricante' || k === 'modelo'}
                valor={atual[k] as Valor<number | string>}
                onChange={(v) => atualizarValor(atual.id, k, v)}
              />
            ))}
            <div className="grade2">
              <label>
                Documentação técnica
                <input value={atual.documentacao} onChange={(e) => atualizarEquipamento(atual.id, { documentacao: e.target.value })} />
              </label>
              <label>
                Necessidade de manutenção
                <input value={atual.manutencao} onChange={(e) => atualizarEquipamento(atual.id, { manutencao: e.target.value })} />
              </label>
            </div>
            <label>
              Observações
              <textarea rows={3} value={atual.obs} onChange={(e) => atualizarEquipamento(atual.id, { obs: e.target.value })} />
            </label>
            <p className="nota">Fotografias: entram com o armazenamento de arquivos na próxima etapa.</p>
            <button
              className="perigo"
              onClick={async () => {
                if (await perguntar(`Remover ${atual.tag} do inventário?`)) {
                  removerEquipamento(atual.id)
                  setSel(null)
                }
              }}
            >
              Remover equipamento
            </button>
            <p className="legenda-sel">
              Classes: <Selo classe="CONF" /> <Selo classe="INF" /> <Selo classe="DOC" /> <Selo classe="EST" /> <Selo classe="PEND" /> <Selo classe="VAL" />
            </p>
          </aside>
        )}
      </div>
    </section>
  )
}
