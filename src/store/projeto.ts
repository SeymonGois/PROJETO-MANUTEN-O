import Dexie, { type Table } from 'dexie'
import { create } from 'zustand'
import type { Equipamento, Projeto, Valor } from '../domain/types'
import { projetoInicial } from '../domain/seed'

class Banco extends Dexie {
  projetos!: Table<Projeto & { chave: string }, string>
  constructor() {
    super('pole-engenharia')
    this.version(1).stores({ projetos: 'chave' })
  }
}
const db = new Banco()
const CHAVE = 'atual'

interface Estado {
  projeto: Projeto
  carregado: boolean
  carregar: () => Promise<void>
  atualizarEquipamento: (id: string, patch: Partial<Equipamento>) => void
  atualizarValor: (id: string, campo: keyof Equipamento, valor: Valor) => void
  adicionarEquipamento: (e: Equipamento) => void
  removerEquipamento: (id: string) => void
  substituirEquipamentos: (lista: Equipamento[]) => void
  atualizarCampoEdificacao: (edId: string, chave: string, valor: Valor) => void
  importarProjeto: (p: Projeto) => void
  restaurarInicial: () => void
}

let timer: ReturnType<typeof setTimeout> | undefined
function salvar(p: Projeto) {
  clearTimeout(timer)
  timer = setTimeout(() => {
    db.projetos.put({ ...p, chave: CHAVE }).catch((e) => console.error('Falha ao salvar', e))
  }, 300)
}

export const useProjeto = create<Estado>((set, get) => {
  const mudar = (fn: (p: Projeto) => Projeto) => {
    const p = { ...fn(get().projeto), atualizadoEm: new Date().toISOString() }
    set({ projeto: p })
    salvar(p)
  }
  return {
    projeto: projetoInicial(),
    carregado: false,
    carregar: async () => {
      try {
        const salvo = await db.projetos.get(CHAVE)
        if (salvo) {
          const { chave: _c, ...p } = salvo
          void _c
          set({ projeto: p, carregado: true })
          return
        }
      } catch (e) {
        console.error('IndexedDB indisponível', e)
      }
      set({ carregado: true })
    },
    atualizarEquipamento: (id, patch) =>
      mudar((p) => ({ ...p, equipamentos: p.equipamentos.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
    atualizarValor: (id, campo, valor) =>
      mudar((p) => ({ ...p, equipamentos: p.equipamentos.map((e) => (e.id === id ? { ...e, [campo]: valor } : e)) })),
    adicionarEquipamento: (e) => mudar((p) => ({ ...p, equipamentos: [...p.equipamentos, e] })),
    removerEquipamento: (id) => mudar((p) => ({ ...p, equipamentos: p.equipamentos.filter((e) => e.id !== id) })),
    substituirEquipamentos: (lista) => mudar((p) => ({ ...p, equipamentos: lista })),
    atualizarCampoEdificacao: (edId, chave, valor) =>
      mudar((p) => ({
        ...p,
        edificacoes: p.edificacoes.map((ed) =>
          ed.id === edId ? { ...ed, campos: ed.campos.map((c) => (c.chave === chave ? { ...c, valor } : c)) } : ed,
        ),
      })),
    importarProjeto: (novo) => mudar(() => novo),
    restaurarInicial: () => mudar(() => projetoInicial()),
  }
})
