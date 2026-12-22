import { useMemo } from 'react'
import { CAMPOS_VALOR, type Classe, type Projeto } from '../domain/types'
import { useProjeto } from '../store/projeto'
import { Selo } from './comuns'

export interface Pendencia {
  origem: string
  item: string
  campo: string
  classe: Classe
  impacto: string
}

const IMPACTO: Record<string, string> = {
  Potência: 'Sem potência de placa não há balanço elétrico nem consumo.',
  Capacidade: 'Sem capacidade nominal não há balanço frigorífico nem verificação de reserva.',
  Comprimento: 'Layout 2D/3D usará contorno estimado.',
  Largura: 'Layout 2D/3D usará contorno estimado.',
  Altura: 'Visualização 3D e interferências com estrutura ficam estimadas.',
  Peso: 'Sem peso não há verificação de base, piso e movimentação de carga.',
  Tensão: 'Sem tensão não há cálculo de corrente.',
  Corrente: 'Sem corrente não há dimensionamento de alimentadores e proteção.',
  Fabricante: 'Impede consultar dados de catálogo.',
  Modelo: 'Impede consultar dados de catálogo.',
  Temperatura: 'Regime de operação indefinido.',
}

export function listarPendencias(p: Projeto, incluirVal = true): Pendencia[] {
  const ok = (c: Classe) => c === 'PEND' || (incluirVal && c === 'VAL')
  const L: Pendencia[] = []
  for (const pr of p.premissas) if (ok(pr.valor.classe)) L.push({ origem: 'Premissa', item: pr.titulo, campo: '—', classe: pr.valor.classe, impacto: pr.impacto })
  for (const ed of p.edificacoes)
    for (const c of ed.campos) if (ok(c.valor.classe)) L.push({ origem: 'Edificação', item: ed.nome, campo: c.rotulo, classe: c.valor.classe, impacto: ed.id === 'ed-terreno' ? 'Necessário para o layout da nova edificação (Alternativas B e C).' : '' })
  for (const e of p.equipamentos)
    for (const [k, r] of CAMPOS_VALOR) if (ok(e[k].classe)) L.push({ origem: 'Equipamento', item: e.tag, campo: r, classe: e[k].classe, impacto: e[k].obs ?? IMPACTO[r] ?? '' })
  return L
}

export function Pendencias() {
  const projeto = useProjeto((s) => s.projeto)
  const L = useMemo(() => listarPendencias(projeto), [projeto])
  const pend = L.filter((x) => x.classe === 'PEND').length
  return (
    <section className="modulo">
      <header className="mod-h">
        <div>
          <p className="eyebrow">Controle de qualidade</p>
          <h1>Pendências de levantamento</h1>
        </div>
        <p className="contagem">
          {pend} pendentes · {L.length - pend} a validar
        </p>
      </header>
      <p className="nota">Lista gerada automaticamente a partir de todo campo marcado como PEND ou VAL. Preencha o dado e mude a classe para removê-lo daqui.</p>
      <div className="tabela-wrap">
        <table className="tabela">
          <thead>
            <tr>
              <th>Origem</th>
              <th>Item</th>
              <th>Campo</th>
              <th>Classe</th>
              <th>Impacto da ausência</th>
            </tr>
          </thead>
          <tbody>
            {L.map((x, i) => (
              <tr key={i}>
                <td>{x.origem}</td>
                <td className="mono">{x.item}</td>
                <td>{x.campo}</td>
                <td>
                  <Selo classe={x.classe} />
                </td>
                <td className="quebra">{x.impacto}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
