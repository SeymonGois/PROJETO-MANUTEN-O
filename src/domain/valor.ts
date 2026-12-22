import type { Classe, Valor } from './types'

export const pend = <T = number>(un = '', obs?: string): Valor<T> => ({ v: null, un, classe: 'PEND', obs })

export const val = <T>(v: T, un: string, classe: Classe, fonte?: string, obs?: string): Valor<T> => ({
  v,
  un,
  classe,
  fonte,
  obs,
})

/** Ordem de confiança: a pior classe das entradas define a classe do resultado. */
const CONFIANCA: Record<Classe, number> = { CONF: 5, DOC: 4, INF: 3, VAL: 2, EST: 1, PEND: 0 }

export function classeResultante(entradas: Classe[]): Classe {
  if (entradas.length === 0) return 'EST'
  if (entradas.includes('PEND')) return 'PEND'
  const pior = entradas.reduce((a, b) => (CONFIANCA[a] <= CONFIANCA[b] ? a : b))
  // Um cálculo nunca é "confirmado" por si só: no máximo herda a classe das entradas.
  return pior
}

export const precisaAtencao = (c: Classe) => c === 'PEND' || c === 'VAL'

export function fmt(x: Valor<number | string>, casas = 1): string {
  if (x.v === null || x.v === '') return '—'
  if (typeof x.v === 'number')
    return `${x.v.toLocaleString('pt-BR', { maximumFractionDigits: casas })}${x.un ? ' ' + x.un : ''}`
  return `${x.v}${x.un ? ' ' + x.un : ''}`
}
