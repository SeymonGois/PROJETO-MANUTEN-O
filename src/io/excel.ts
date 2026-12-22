import ExcelJS from 'exceljs'
import { CAMPOS_VALOR, CLASSES, type Classe, type Equipamento, type Valor } from '../domain/types'
import { equipamentoVazio } from '../domain/seed'

/**
 * Formato da planilha de inventário: uma linha por equipamento.
 * Cada campo rastreável ocupa 4 colunas: valor, unidade, classe, fonte.
 */
const SIMPLES = [
  ['id', 'ID'],
  ['tag', 'TAG'],
  ['descricao', 'Descrição'],
  ['tipo', 'Tipo'],
  ['disciplina', 'Disciplina'],
  ['regime', 'Regime'],
  ['regimeEditavel', 'Regime editável (S/N)'],
  ['localAtual', 'Localização atual'],
  ['localProposto', 'Localização proposta'],
  ['condicao', 'Condição operacional'],
  ['criticidade', 'Criticidade'],
  ['documentacao', 'Documentação técnica'],
  ['manutencao', 'Necessidade de manutenção'],
  ['obs', 'Observações'],
] as const

export function cabecalho(): string[] {
  const h: string[] = SIMPLES.map(([, r]) => r)
  for (const [, r] of CAMPOS_VALOR) h.push(`${r}`, `${r} — unidade`, `${r} — classe`, `${r} — fonte`)
  return h
}

export function linhaDe(e: Equipamento): (string | number | null)[] {
  const l: (string | number | null)[] = SIMPLES.map(([k]) => {
    const x = e[k]
    return typeof x === 'boolean' ? (x ? 'S' : 'N') : (x as string)
  })
  for (const [k] of CAMPOS_VALOR) {
    const v = e[k] as Valor
    l.push(v.v, v.un, v.classe, v.fonte ?? '')
  }
  return l
}

export async function exportarInventario(lista: Equipamento[]): Promise<Blob> {
  const wb = new ExcelJS.Workbook()
  wb.creator = 'Pole Engenharia de Utilidades'
  const ws = wb.addWorksheet('Inventário')
  ws.addRow(cabecalho())
  ws.getRow(1).font = { bold: true }
  ws.views = [{ state: 'frozen', ySplit: 1, xSplit: 2 }]
  lista.forEach((e) => ws.addRow(linhaDe(e)))
  ws.columns.forEach((c) => (c.width = 16))
  const leg = wb.addWorksheet('Legenda')
  leg.addRow(['Classe', 'Significado'])
  leg.addRows([
    ['CONF', 'Confirmado'],
    ['INF', 'Informado pelo usuário'],
    ['DOC', 'Extraído de documento'],
    ['EST', 'Estimado'],
    ['PEND', 'Pendente de levantamento'],
    ['VAL', 'Necessita validação técnica'],
  ])
  const buf = await wb.xlsx.writeBuffer()
  return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

const texto = (x: unknown) => (x === null || x === undefined ? '' : typeof x === 'object' && 'text' in (x as object) ? String((x as { text: unknown }).text) : String(x))

export interface ResultadoImportacao {
  equipamentos: Equipamento[]
  avisos: string[]
}

/** Lê a planilha no formato exportado. Linhas sem TAG são ignoradas. Valores sem classe válida viram VAL. */
export async function importarInventario(arquivo: ArrayBuffer, base: Equipamento[]): Promise<ResultadoImportacao> {
  const wb = new ExcelJS.Workbook()
  await wb.xlsx.load(arquivo)
  const ws = wb.getWorksheet('Inventário') ?? wb.worksheets[0]
  if (!ws) throw new Error('Planilha vazia.')
  const cab = (ws.getRow(1).values as unknown[]).slice(1).map(texto)
  const esperado = cabecalho()
  const faltam = esperado.filter((h) => !cab.includes(h))
  if (faltam.length) throw new Error(`Colunas ausentes: ${faltam.slice(0, 5).join(', ')}${faltam.length > 5 ? '…' : ''}`)
  const col = (h: string) => cab.indexOf(h) + 1
  const avisos: string[] = []
  const lista: Equipamento[] = []
  ws.eachRow((row, i) => {
    if (i === 1) return
    const g = (h: string) => row.getCell(col(h)).value
    const tag = texto(g('TAG')).trim()
    if (!tag) return
    const id = texto(g('ID')).trim() || `eq-imp-${i}`
    const ref = base.find((b) => b.id === id)
    const e: Equipamento = ref ? structuredClone(ref) : equipamentoVazio(tag)
    e.id = id
    for (const [k, r] of SIMPLES) {
      if (k === 'id') continue
      const v = texto(g(r))
      if (k === 'regimeEditavel') e.regimeEditavel = v.toUpperCase() === 'S'
      else (e as unknown as Record<string, string>)[k] = v
    }
    for (const [k, r] of CAMPOS_VALOR) {
      const bruto = g(r)
      let classe = texto(g(`${r} — classe`)).toUpperCase() as Classe
      if (!CLASSES.includes(classe)) {
        avisos.push(`${tag}: classe inválida em "${r}", marcada como VAL.`)
        classe = 'VAL'
      }
      const s = texto(bruto).trim()
      const num = s === '' ? null : Number(s.replace(',', '.'))
      const isTexto = k === 'fabricante' || k === 'modelo'
      const v = s === '' ? null : isTexto ? s : Number.isFinite(num) ? num : s
      if (v === null && classe !== 'PEND') classe = 'PEND'
      ;(e as unknown as Record<string, Valor>)[k] = { v, un: texto(g(`${r} — unidade`)), classe, fonte: texto(g(`${r} — fonte`)) || undefined }
    }
    lista.push(e)
  })
  return { equipamentos: lista, avisos }
}
