import { describe, expect, it } from 'vitest'
import { equipamentosIniciais } from '../domain/seed'
import { exportarInventario, importarInventario } from './excel'

describe('Excel do inventário', () => {
  it('exporta e reimporta sem perder valores nem classes', async () => {
    const base = equipamentosIniciais()
    const blob = await exportarInventario(base)
    const r = await importarInventario(await blob.arrayBuffer(), base)
    expect(r.equipamentos).toHaveLength(base.length)
    const may = r.equipamentos.find((e) => e.tag === 'MAY-03')!
    expect(may.potencia).toMatchObject({ v: 275, un: 'CV', classe: 'VAL' })
    expect(may.fabricante.v).toBe('Mayekawa')
    expect(r.equipamentos.find((e) => e.tag === 'SAB-01')!.regimeEditavel).toBe(true)
    expect(r.equipamentos.find((e) => e.tag === 'RL-01')!.capacidade.classe).toBe('CONF')
  })
})
