import { describe, expect, it } from 'vitest'
import { carregamento, correnteNominal, correnteTrifasica, reservaNecessaria } from './eletrica'
import { classeResultante } from '../domain/valor'

describe('correnteTrifasica', () => {
  it('300 kVA em 380 V ≈ 455,8 A', () => {
    expect(correnteTrifasica(300, 380)).toBeCloseTo(455.8, 1)
  })
  it('2.400 kVA em 380 V ≈ 3.646,4 A', () => {
    expect(correnteTrifasica(2400, 380)).toBeCloseTo(3646.4, 1)
  })
})

describe('rastreabilidade', () => {
  it('entrada pendente bloqueia o resultado', () => {
    const r = correnteNominal({ nome: 'S', v: null, un: 'kVA', classe: 'PEND' }, { nome: 'V', v: 380, un: 'V', classe: 'INF' })
    expect(r.v).toBeNull()
    expect(r.classe).toBe('PEND')
    expect(r.alertas[0]).toMatch(/pendente/)
  })
  it('resultado herda a pior classe', () => {
    expect(classeResultante(['CONF', 'INF', 'VAL'])).toBe('VAL')
    expect(classeResultante(['CONF', 'DOC'])).toBe('DOC')
  })
})

describe('cenários', () => {
  const p = { nome: 'Demanda', v: 1315, un: 'kW', classe: 'INF' as const }
  const fp = { nome: 'FP', v: 0.92, un: '', classe: 'VAL' as const }
  it('1.315 kW / 0,92 sobre 1.500 kVA ≈ 95,3 %', () => {
    const r = carregamento(p, fp, { nome: 'S', v: 1500, un: 'kVA', classe: 'CONF' })
    expect(r.v).toBeCloseTo(95.29, 1)
    expect(r.alertas.some((a) => a.includes('85 %'))).toBe(true)
  })
  it('reserva de 70 % ≈ 2.430 kVA', () => {
    const r = reservaNecessaria(p, { nome: 'R', v: 70, un: '%', classe: 'INF' }, fp)
    expect(r.v).toBeCloseTo(2429.9, 0)
  })
})
