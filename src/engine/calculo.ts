import type { Classe } from '../domain/types'
import { classeResultante } from '../domain/valor'

/** Resultado de cálculo rastreável: fórmula, entradas, premissas, resultado, alertas e limitações. */
export interface Entrada {
  nome: string
  v: number | null
  un: string
  classe: Classe
}

export interface Resultado {
  titulo: string
  formula: string
  entradas: Entrada[]
  premissas: string[]
  v: number | null
  un: string
  classe: Classe
  alertas: string[]
  limitacoes: string[]
}

export function calcular(
  titulo: string,
  formula: string,
  entradas: Entrada[],
  f: (...xs: number[]) => number,
  un: string,
  opts: { premissas?: string[]; limitacoes?: string[]; alertas?: (v: number) => string[] } = {},
): Resultado {
  const classe = classeResultante(entradas.map((e) => e.classe))
  const faltando = entradas.filter((e) => e.v === null)
  const v = faltando.length ? null : f(...entradas.map((e) => e.v as number))
  const alertas = faltando.map((e) => `Entrada pendente: ${e.nome}. Resultado não calculado.`)
  if (v !== null && opts.alertas) alertas.push(...opts.alertas(v))
  if (v !== null && classe !== 'CONF' && classe !== 'DOC')
    alertas.push('Resultado baseado em dados não confirmados: não usar para dimensionamento final.')
  return { titulo, formula, entradas, premissas: opts.premissas ?? [], v, un, classe, alertas, limitacoes: opts.limitacoes ?? [] }
}
