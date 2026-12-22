import { calcular, type Entrada, type Resultado } from './calculo'

export const CV_KW = 0.7355
export const KCALH_KW = 1.163 / 1000

/** Corrente nominal trifásica: I = S / (√3 · V). S em kVA, V em volts → A. */
export const correnteTrifasica = (kva: number, v: number) => (kva * 1000) / (Math.sqrt(3) * v)

/** Potência aparente a partir da ativa: S = P / FP. */
export const kvaDeKw = (kw: number, fp: number) => kw / fp

export function correnteNominal(s: Entrada, v: Entrada): Resultado {
  return calcular('Corrente nominal no secundário', 'I = S / (√3 × V)', [s, v], correnteTrifasica, 'A', {
    limitacoes: ['Corrente em regime nominal; não considera sobrecarga admissível nem harmônicos.'],
  })
}

export function carregamento(demandaKw: Entrada, fp: Entrada, instaladoKva: Entrada): Resultado {
  return calcular(
    'Carregamento equivalente dos transformadores',
    'C = (P / FP) / S_instalada × 100',
    [demandaKw, fp, instaladoKva],
    (p, f, s) => (kvaDeKw(p, f) / s) * 100,
    '%',
    {
      premissas: ['Toda a demanda passa pelos transformadores somados (sem considerar distribuição real por barramento).'],
      limitacoes: ['Demanda contratada não é a demanda máxima medida.'],
      alertas: (c) => (c > 100 ? ['Carregamento acima de 100 %.'] : c > 85 ? ['Carregamento acima de 85 %: pouca margem.'] : []),
    },
  )
}

export function reservaNecessaria(demandaKw: Entrada, reservaPct: Entrada, fp: Entrada): Resultado {
  return calcular(
    'Potência aparente com reserva',
    'S = P × (1 + R/100) / FP',
    [demandaKw, reservaPct, fp],
    (p, r, f) => kvaDeKw(p * (1 + r / 100), f),
    'kVA',
    { limitacoes: ['A reserva deve ser aplicada sobre a demanda máxima medida, não sobre a contratada.'] },
  )
}
