import type { Edificacao, Equipamento, Premissa, Projeto, Regime, TipoEquipamento, Disciplina } from './types'
import { pend, val } from './valor'

const BRIEF = 'Briefing Seymon 21/12/2026'
const BRIEF2 = 'Mensagem Seymon 22/12/2026'
const PLANTA = 'SIE221_A prancha 04/28 R01 + MTSE R01 (confirmado por Seymon 21/12/2026)'

let n = 0
function eq(
  tag: string,
  descricao: string,
  tipo: TipoEquipamento,
  disciplina: Disciplina,
  regime: Regime,
  extra: Partial<Equipamento> = {},
): Equipamento {
  n += 1
  return {
    id: `eq-${String(n).padStart(3, '0')}`,
    tag,
    descricao,
    tipo,
    disciplina,
    fabricante: pend<string>(),
    modelo: pend<string>(),
    regime,
    regimeEditavel: false,
    potencia: pend('CV'),
    capacidade: pend('kW'),
    comprimento: pend('m'),
    largura: pend('m'),
    altura: pend('m'),
    peso: pend('kg'),
    tensao: pend('V'),
    corrente: pend('A'),
    temperatura: pend('°C'),
    localAtual: '',
    localProposto: '',
    condicao: 'Operacional',
    criticidade: '',
    documentacao: '',
    manutencao: '',
    obs: '',
    ...extra,
  }
}

export function equipamentosIniciais(): Equipamento[] {
  n = 0
  const L: Equipamento[] = []

  // Compressores Mayekawa (parafuso). A planta R01 mostra 2 parafusos; o de 150 CV será incluído (Seymon, 22/12).
  const may: [string, number, Regime, string, string][] = [
    ['MAY-01', 150, '-35 °C', 'A incluir na planta (não desenhado na R01)', 'Seymon (22/12): compressor parafuso de 150 CV que falta na planta.'],
    ['MAY-02', 125, '-35 °C', 'Faixa externa coberta (item 49)', 'Associação item 49 × TAG a confirmar.'],
    ['MAY-03', 275, '-10 °C', 'Faixa externa coberta (item 49)', 'Associação item 49 × TAG a confirmar.'],
  ]
  for (const [tag, cv, reg, local, obs] of may)
    L.push(
      eq(tag, 'Compressor parafuso de amônia', 'Compressor parafuso', 'Refrigeração', reg, {
        fabricante: val('Mayekawa', '', 'INF', BRIEF),
        potencia: val(cv, 'CV', 'VAL', BRIEF, 'Confirmar se é potência de placa do motor.'),
        temperatura: val(Number(reg.replace(' °C', '')), '°C', 'INF', BRIEF),
        capacidade: pend('kW', 'Capacidade frigorífica: exige ficha/seleção do fabricante nas temperaturas reais.'),
        localAtual: local,
        criticidade: 'A',
        obs,
      }),
    )

  // Sabroe (alternativos, flexíveis)
  const sab: [string, string][] = [
    ['SAB-01', '106E'],
    ['SAB-02', '108L'],
    ['SAB-03', '108L'],
    ['SAB-04', '108L'],
  ]
  sab.forEach(([tag, modelo], i) =>
    L.push(
      eq(tag, 'Compressor alternativo de amônia', 'Compressor alternativo', 'Refrigeração', i < 2 ? '-10 °C' : '-35 °C', {
        fabricante: val('Sabroe', '', 'INF', BRIEF),
        modelo: val(modelo, '', 'INF', BRIEF),
        regimeEditavel: true,
        potencia: val(100, 'CV', 'VAL', BRIEF, 'Confirmar se é potência de placa do motor.'),
        capacidade: pend('kW', 'Capacidade frigorífica: exige ficha/seleção do fabricante.'),
        localAtual: 'Sala de máquinas interna (item 50)',
        criticidade: 'A',
        obs: 'Atende -10 °C ou -35 °C. Distribuição usual 2 + 2; associação não fixa.',
      }),
    ),
  )

  for (const tag of ['CD-01', 'CD-02'])
    L.push(
      eq(tag, 'Condensador evaporativo', 'Condensador evaporativo', 'Refrigeração', 'N/A', {
        capacidade: val(2_000_000 / 2, 'kcal/h', 'EST', BRIEF, 'Informado 2.000.000 kcal/h em conjunto; divisão igual é estimativa.'),
        localAtual: 'Sobre a estrutura dos reservatórios (informado) — não desenhado na R01',
        criticidade: 'A',
      }),
    )

  for (const r of ['-10 °C', '-35 °C'] as Regime[])
    for (const i of [1, 2])
      L.push(
        eq(`BB-${r.replace(' °C', '').replace('-', '')}-0${i}`, `Bomba de amônia ${r}`, 'Bomba de amônia', 'Refrigeração', r, {
          capacidade: pend('m³/h', 'Vazão e altura manométrica pendentes.'),
          potencia: pend('kW'),
          criticidade: 'A',
        }),
      )

  for (const tag of ['RL-01', 'RL-02'])
    L.push(
      eq(tag, 'Reservatório de amônia', 'Reservatório de líquido', 'Refrigeração', 'N/A', {
        capacidade: val(4000, 'kg', 'CONF', PLANTA, 'Briefing citava 3 × 4.000 L; planta confirmada mostra 2 × 4.000 kg.'),
        localAtual: 'Faixa externa coberta (item 48)',
        criticidade: 'A',
        documentacao: 'Prontuário NR-13 pendente',
      }),
    )

  for (const r of ['-10 °C', '-35 °C'] as Regime[])
    L.push(
      eq(`SL-${r.replace(' °C', '').replace('-', '')}`, `Separador de líquido ${r}`, 'Separador de líquido', 'Refrigeração', r, {
        altura: val(3, 'm', 'VAL', BRIEF, 'A confirmar.'),
        comprimento: val(1, 'm', 'VAL', BRIEF, 'Diâmetro informado; a confirmar.'),
        largura: val(1, 'm', 'VAL', BRIEF, 'Diâmetro informado; a confirmar.'),
        criticidade: 'A',
        obs: r === '-35 °C' ? 'Substituição prevista (Plano de Melhoria da Amônia, item 8).' : '',
      }),
    )

  L.push(
    eq('SK-AG-01', 'Skid de água gelada', 'Skid de água gelada', 'Refrigeração', 'Água gelada', {
      fabricante: val('TecSul', '', 'INF', BRIEF),
      criticidade: 'B',
    }),
  )

  for (const i of [1, 2, 3, 4])
    L.push(
      eq(`TR-0${i}`, 'Transformador a óleo 13,8 kV / 380 V', 'Transformador', 'Elétrica', 'N/A', {
        potencia: val(300, 'kVA', 'CONF', PLANTA),
        tensao: val(380, 'V', 'INF', BRIEF, 'Primário 13,8 kV.'),
        localAtual: 'Subestação (item 47)',
        criticidade: 'A',
        obs: 'Impedância, grupo de ligação e tapes pendentes (necessários para paralelismo).',
      }),
    )
  L.push(
    eq('TR-05', 'Transformador aéreo — administração', 'Transformador', 'Elétrica', 'N/A', {
      potencia: val(300, 'kVA', 'INF', BRIEF),
      tensao: val(380, 'V', 'INF', BRIEF),
      localAtual: 'Poste — área administrativa',
      criticidade: 'B',
    }),
  )
  return L
}

export function premissasIniciais(): Premissa[] {
  return [
    { id: 'p-prod-atual', titulo: 'Produção atual', valor: val(2200, 't/mês', 'INF', BRIEF), impacto: 'Base do consumo específico.' },
    { id: 'p-prod-meta', titulo: 'Meta de produção (Cenário 1)', valor: val(3000, 't/mês', 'INF', BRIEF), impacto: 'Crescimento de 36,36 % na produção; não é aplicado diretamente às cargas.' },
    { id: 'p-reserva', titulo: 'Reserva de capacidade (Cenário 2)', valor: val(70, '%', 'INF', BRIEF), impacto: 'Aplicada sobre a demanda atual medida, por sistema.' },
    { id: 'p-demanda', titulo: 'Demanda contratada', valor: val(1315, 'kW', 'INF', BRIEF2), impacto: 'É contratada, não medida. A demanda máxima registrada continua pendente.' },
    { id: 'p-demanda-med', titulo: 'Demanda máxima medida (12 meses)', valor: pend('kW'), impacto: 'Sem ela, o Cenário 2 não pode ser calculado com dado real.' },
    { id: 'p-alvo-kva', titulo: 'Potência-alvo da nova subestação', valor: val(2400, 'kVA', 'INF', BRIEF2, 'Decisão do usuário.'), impacto: 'Base do dimensionamento elétrico da nova subestação.' },
    { id: 'p-fp', titulo: 'Fator de potência de referência', valor: val(0.92, '', 'VAL', 'Limite regulatório de referência; confirmar com fatura'), impacto: 'Converte kW em kVA.' },
    { id: 'p-cv-total', titulo: 'Potência total dos compressores', valor: val(950, 'CV', 'VAL', 'Soma dos 7 compressores (briefing citava 850 CV)'), impacto: 'Confirmar placas.' },
  ]
}

export function edificacoesIniciais(): Edificacao[] {
  const c = (chave: string, rotulo: string, valor = pend<number | string>('m')) => ({ chave, rotulo, valor })
  return [
    {
      id: 'ed-sm-atual',
      nome: 'Sala de máquinas existente',
      campos: [
        c('area', 'Área interna', val(121.07, 'm²', 'CONF', PLANTA)),
        c('pe', 'Pé-direito', val(6.5, 'm', 'CONF', PLANTA)),
        c('envelope', 'Envelope com faixa externa', val('18 × 12,85', 'm', 'INF', BRIEF)),
      ],
    },
    {
      id: 'ed-se-atual',
      nome: 'Subestação existente',
      campos: [
        c('area', 'Área', val(70.99, 'm²', 'CONF', PLANTA)),
        c('pe', 'Pé-direito', val(4.5, 'm', 'CONF', PLANTA)),
      ],
    },
    {
      id: 'ed-terreno',
      nome: 'Terreno da nova edificação',
      campos: [
        c('local', 'Localização', val('Antes do estacionamento, junto à Manutenção', '', 'INF', BRIEF2)),
        c('faixa', 'Largura: faixa a oeste da parede da Manutenção', val(16, 'm', 'INF', BRIEF2 + ' (parede oeste, confirmado 22/12)')),
        c('comprimento', 'Comprimento disponível (ao longo da parede oeste)', val(17.5, 'm', 'EST', 'DWG 02-PLANTA-GERAL rev.zametal: parede oeste da Manutenção (y −1.666,0 a −1.648,5)', 'Confirmar em campo; pode se estender além da parede.')),
                c('area', 'Área total', val(280, 'm²', 'EST', '16 m × 17,5 m')),
        c('distancias', 'Distâncias das estruturas existentes'),
        c('restricoes', 'Restrições de construção', pend('')),
        c('acessos', 'Acessos para caminhões e equipamentos', pend('')),
        c('circulacao', 'Áreas de circulação', pend('')),
        c('altura', 'Limitação de altura'),
      ],
    },
  ]
}

export function projetoInicial(): Projeto {
  return {
    versao: 1,
    nome: 'Modernização da sala de máquinas e subestação — Pole Alimentos',
    atualizadoEm: new Date().toISOString(),
    equipamentos: equipamentosIniciais(),
    premissas: premissasIniciais(),
    edificacoes: edificacoesIniciais(),
  }
}

/** Equipamento novo, com todos os campos rastreáveis pendentes. */
export function equipamentoVazio(tag = 'NOVO'): Equipamento {
  const e = eq(tag, '', 'Outro', 'Mecânica', 'N/A', { condicao: '' })
  e.id = `eq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
  return e
}
