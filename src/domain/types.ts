/**
 * Modelo de dados rastreável.
 * Todo número do projeto é um `Valor`: valor + unidade + classificação + fonte.
 */

export const CLASSES = ['CONF', 'INF', 'DOC', 'EST', 'PEND', 'VAL'] as const
export type Classe = (typeof CLASSES)[number]

export const CLASSE_ROTULO: Record<Classe, string> = {
  CONF: 'Confirmado',
  INF: 'Informado pelo usuário',
  DOC: 'Extraído de documento',
  EST: 'Estimado',
  PEND: 'Pendente de levantamento',
  VAL: 'Necessita validação técnica',
}

export interface Valor<T = number | string> {
  v: T | null
  un: string
  classe: Classe
  fonte?: string
  data?: string
  obs?: string
}

export type TipoEquipamento =
  | 'Compressor parafuso'
  | 'Compressor alternativo'
  | 'Condensador evaporativo'
  | 'Bomba de amônia'
  | 'Reservatório de líquido'
  | 'Separador de líquido'
  | 'Skid de água gelada'
  | 'Transformador'
  | 'Outro'

export type Regime = '-10 °C' | '-35 °C' | 'Flexível' | 'Água gelada' | 'N/A'

export type Disciplina = 'Refrigeração' | 'Elétrica' | 'Mecânica' | 'Civil'

export type Criticidade = 'A' | 'B' | 'C' | ''

export interface Equipamento {
  id: string
  tag: string
  descricao: string
  tipo: TipoEquipamento
  disciplina: Disciplina
  fabricante: Valor<string>
  modelo: Valor<string>
  regime: Regime
  /** Regime pode ser reatribuído (ex.: Sabroe flexíveis). */
  regimeEditavel: boolean
  potencia: Valor<number>
  capacidade: Valor<number>
  comprimento: Valor<number>
  largura: Valor<number>
  altura: Valor<number>
  peso: Valor<number>
  tensao: Valor<number>
  corrente: Valor<number>
  temperatura: Valor<number>
  localAtual: string
  localProposto: string
  condicao: string
  criticidade: Criticidade
  documentacao: string
  manutencao: string
  obs: string
}

/** Campos numéricos/rastreáveis do equipamento (para tabelas e pendências). */
export const CAMPOS_VALOR = [
  ['fabricante', 'Fabricante'],
  ['modelo', 'Modelo'],
  ['potencia', 'Potência'],
  ['capacidade', 'Capacidade'],
  ['comprimento', 'Comprimento'],
  ['largura', 'Largura'],
  ['altura', 'Altura'],
  ['peso', 'Peso'],
  ['tensao', 'Tensão'],
  ['corrente', 'Corrente'],
  ['temperatura', 'Temperatura'],
] as const

export type CampoValor = (typeof CAMPOS_VALOR)[number][0]

export interface Premissa {
  id: string
  titulo: string
  valor: Valor
  impacto: string
}

export interface Edificacao {
  id: string
  nome: string
  campos: { chave: string; rotulo: string; valor: Valor }[]
}

export interface Projeto {
  versao: number
  nome: string
  atualizadoEm: string
  equipamentos: Equipamento[]
  premissas: Premissa[]
  edificacoes: Edificacao[]
}
