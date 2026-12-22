import { useEffect, useRef, useState } from 'react'
import { useProjeto } from './store/projeto'
import { VisaoGeral } from './ui/VisaoGeral'
import { Inventario } from './ui/Inventario'
import { Pendencias } from './ui/Pendencias'
import { Areas } from './ui/Areas'
import { baixar } from './ui/comuns'
import { avisar, Dialogo, perguntar } from './ui/dialogo'
import type { Projeto } from './domain/types'

const MODULOS: { id: string; n: string; nome: string; fase?: number }[] = [
  { id: 'visao', n: '01', nome: 'Visão geral' },
  { id: 'inventario', n: '02', nome: 'Inventário técnico' },
  { id: 'areas', n: '—', nome: 'Áreas e terreno' },
  { id: 'pendencias', n: '—', nome: 'Pendências' },
  { id: 'layout', n: '03', nome: 'Planta baixa e layout 2D', fase: 4 },
  { id: '3d', n: '04', nome: 'Visualização 3D', fase: 5 },
  { id: 'frio', n: '05', nome: 'Engenharia de refrigeração', fase: 6 },
  { id: 'eletrica', n: '06', nome: 'Engenharia elétrica', fase: 6 },
  { id: 'eficiencia', n: '07', nome: 'Eficiência energética', fase: 7 },
  { id: 'seguranca', n: '08', nome: 'Análise de segurança', fase: 7 },
  { id: 'alternativas', n: '09', nome: 'Estudo de alternativas', fase: 7 },
  { id: 'capex', n: '10', nome: 'CAPEX e viabilidade', fase: 8 },
  { id: 'execucao', n: '11', nome: 'Planejamento de execução', fase: 8 },
]

export default function App() {
  const { carregar, carregado, projeto, importarProjeto, restaurarInicial } = useProjeto()
  const [mod, setMod] = useState(() => location.hash.slice(1) || 'visao')
  const arq = useRef<HTMLInputElement>(null)
  useEffect(() => {
    carregar()
  }, [carregar])
  useEffect(() => {
    location.hash = mod
  }, [mod])

  const m = MODULOS.find((x) => x.id === mod) ?? MODULOS[0]

  async function abrir(f: File) {
    try {
      const p = JSON.parse(await f.text()) as Projeto
      if (!Array.isArray(p.equipamentos) || !Array.isArray(p.premissas)) throw new Error('Arquivo não é um projeto válido.')
      if (await perguntar('Substituir o projeto atual pelo arquivo?')) importarProjeto(p)
    } catch (e) {
      await avisar((e as Error).message)
    }
  }

  return (
    <div className="app">
      <nav className="lateral" aria-label="Módulos">
        <div className="marca">
          <span className="marca-s">POLE</span>
          <span>Engenharia de utilidades</span>
        </div>
        <ul>
          {MODULOS.map((x) => (
            <li key={x.id}>
              <button className={x.id === mod ? 'ativo' : ''} onClick={() => setMod(x.id)} aria-current={x.id === mod}>
                <span className="mono n">{x.n}</span> {x.nome}
                {x.fase && <span className="fase">F{x.fase}</span>}
              </button>
            </li>
          ))}
        </ul>
        <div className="arquivo">
          <button onClick={async () => { if (!(await baixar(new Blob([JSON.stringify(projeto, null, 1)], { type: 'application/json' }), 'projeto-pole.json'))) await avisar('O download não foi liberado nesta visualização.') }}>Salvar projeto (.json)</button>
          <button onClick={() => arq.current?.click()}>Abrir projeto</button>
          <input ref={arq} type="file" accept=".json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) abrir(f) }} />
          <button className="link" onClick={async () => (await perguntar('Restaurar o inventário inicial do diagnóstico? As edições locais serão perdidas.')) && restaurarInicial()}>
            Restaurar dados iniciais
          </button>
        </div>
      </nav>
      <main className="conteudo">
        <div className="faixa">Ferramenta de apoio à engenharia. Nada aqui é projeto executivo ou liberado para construção.</div>
        {!carregado ? (
          <p className="nota">Carregando…</p>
        ) : mod === 'visao' ? (
          <VisaoGeral />
        ) : mod === 'inventario' ? (
          <Inventario />
        ) : mod === 'pendencias' ? (
          <Pendencias />
        ) : mod === 'areas' ? (
          <Areas />
        ) : (
          <section className="modulo">
            <p className="eyebrow">Módulo {m.n}</p>
            <h1>{m.nome}</h1>
            <p className="nota">Previsto para a Fase {m.fase}. Será liberado após a validação da fase atual.</p>
          </section>
        )}
      </main>
      <Dialogo />
    </div>
  )
}
