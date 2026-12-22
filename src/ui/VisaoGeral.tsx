import { useMemo } from 'react'
import type { Classe, Projeto } from '../domain/types'
import { classeResultante } from '../domain/valor'
import { carregamento, correnteNominal, reservaNecessaria } from '../engine/eletrica'
import type { Entrada } from '../engine/calculo'
import { useProjeto } from '../store/projeto'
import { CartaoCalculo, Selo } from './comuns'
import { listarPendencias } from './Pendencias'

function soma(p: Projeto, filtro: (t: string) => boolean, un: string) {
  const l = p.equipamentos.filter((e) => filtro(e.tipo) && e.potencia.un === un)
  const pend = l.some((e) => e.potencia.v === null)
  const v = l.reduce((t, e) => t + (typeof e.potencia.v === 'number' ? e.potencia.v : 0), 0)
  return { v, n: l.length, classe: (pend ? 'PEND' : classeResultante(l.map((e) => e.potencia.classe))) as Classe }
}

const premissa = (p: Projeto, id: string, nome: string): Entrada => {
  const x = p.premissas.find((q) => q.id === id)!
  return { nome, v: typeof x.valor.v === 'number' ? x.valor.v : null, un: x.valor.un, classe: x.valor.classe }
}

export function VisaoGeral() {
  const p = useProjeto((s) => s.projeto)
  const comp = soma(p, (t) => t.startsWith('Compressor'), 'CV')
  const trafo = soma(p, (t) => t === 'Transformador', 'kVA')
  const pend = useMemo(() => listarPendencias(p), [p])

  const demanda = premissa(p, 'p-demanda', 'Demanda contratada')
  const fp = premissa(p, 'p-fp', 'Fator de potência')
  const alvo = premissa(p, 'p-alvo-kva', 'Potência-alvo')
  const calcs = [
    carregamento(demanda, fp, { nome: 'Potência instalada', v: trafo.v, un: 'kVA', classe: trafo.classe }),
    reservaNecessaria(demanda, premissa(p, 'p-reserva', 'Reserva'), fp),
    correnteNominal(alvo, { nome: 'Tensão secundária', v: 380, un: 'V', classe: 'INF' }),
  ]

  const kpis: [string, string, Classe | null][] = [
    ['Equipamentos cadastrados', String(p.equipamentos.length), null],
    ['Potência dos compressores', `${comp.v.toLocaleString('pt-BR')} CV · ${comp.n} un.`, comp.classe],
    ['Transformadores instalados', `${trafo.v.toLocaleString('pt-BR')} kVA · ${trafo.n} un.`, trafo.classe],
    ['Potência-alvo da nova subestação', `${(alvo.v ?? 0).toLocaleString('pt-BR')} kVA`, alvo.classe],
    ['Demanda contratada', `${(demanda.v ?? 0).toLocaleString('pt-BR')} kW`, demanda.classe],
    ['Pendências e validações', String(pend.length), null],
  ]

  return (
    <section className="modulo">
      <header className="mod-h">
        <div>
          <p className="eyebrow">Módulo 01</p>
          <h1>Visão geral</h1>
        </div>
      </header>
      <div className="kpis">
        {kpis.map(([r, v, c]) => (
          <div key={r} className="kpi">
            <span className="kpi-r">{r}</span>
            <span className="kpi-v">{v}</span>
            {c && <Selo classe={c} />}
          </div>
        ))}
      </div>
      <h2 className="sec">Cálculos preliminares rastreáveis</h2>
      <p className="nota">Cada cartão mostra fórmula, entradas e classes. O resultado herda a pior classe das entradas e é bloqueado se faltar algum dado.</p>
      <div className="calcs">
        {calcs.map((r) => (
          <CartaoCalculo key={r.titulo} r={r} />
        ))}
      </div>
      <h2 className="sec">Situação do projeto</h2>
      <ol className="fases">
        {[
          ['1', 'Inspeção e diagnóstico', 'ok'],
          ['2', 'Arquitetura', 'ok'],
          ['3', 'Banco de dados e inventário', 'atual'],
          ['4', 'Layout 2D (base DWG → DXF)', ''],
          ['5', 'Visualização 3D', ''],
          ['6', 'Engenharia frigorífica e elétrica', ''],
          ['7', 'Capacidade e eficiência', ''],
          ['8', 'CAPEX e viabilidade', ''],
          ['9', 'Relatórios', ''],
          ['10', 'Testes e documentação', ''],
        ].map(([n, t, s]) => (
          <li key={n} className={s}>
            <span className="mono">F{n}</span> {t}
          </li>
        ))}
      </ol>
    </section>
  )
}
