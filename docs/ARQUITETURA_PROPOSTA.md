# ARQUITETURA PROPOSTA — Aplicação de Engenharia · Modernização Pole Alimentos

Revisão R0 · 21/12/2026 · Fase 2 (rascunho para validação)

## 1. Princípios

1. **Rastreabilidade primeiro:** todo valor numérico é um objeto com `valor`, `unidade`, `classe` (CONF / INF / DOC / EST / PEND / VAL), `fonte`, `data` e `responsável`. Nenhum número "solto".
2. **Cálculo como objeto:** cada cálculo guarda fórmula, entradas (com suas classes), premissas, resultado, alertas e limitações. Se qualquer entrada for PEND, o resultado não é exibido como valor final; se for EST/INF, o resultado herda o selo "não confirmado".
3. **Dimensões reais:** o modelo trabalha em metros, em coordenadas da planta original. Equipamento sem dimensão confirmada aparece com contorno tracejado e selo "estimado".
4. **Originais intocados:** arquivos importados são guardados somente para leitura; todo trabalho é feito em camadas próprias.
5. **Cenários isolados:** "Atual", "Alternativa A/B/C" e cenários de capacidade são cópias versionadas do modelo, comparáveis lado a lado.

## 2. Pilha tecnológica

| Camada | Escolha | Por quê |
|---|---|---|
| Interface | React + TypeScript + Vite | Padrão de mercado, tipagem forte para cálculos de engenharia |
| Estilo | CSS próprio com tokens (branco, preto, cinzas, um acento de alerta) | Identidade industrial sóbria, sem dependência pesada |
| Estado | Zustand | Simples, adequado a editor gráfico |
| Persistência | IndexedDB (Dexie) local + exportação/importação de projeto em JSON | Funciona offline na fábrica; projeto pode ser versionado e compartilhado como arquivo |
| Layout 2D | SVG/Canvas com Konva (react-konva) | Camadas, arrastar, rotacionar, cotas, seleção |
| Importação de planta | `dxf-parser` (DXF); `pdf.js` (PDF como fundo calibrado); DWG via conversão externa para DXF | DWG não é legível no navegador |
| 3D | Three.js via react-three-fiber + drei | Solicitado; câmera orbital, alternância atual/futuro, destaque de interferências |
| Diagramas (P&ID simplificado e unifilar) | SVG gerado a partir do modelo de dados | Diagrama sempre coerente com o cadastro |
| Gráficos | Recharts ou Observable Plot | Gráficos claros de capacidade e consumo |
| Excel | SheetJS (xlsx) | Importar/exportar inventário, cargas e CAPEX |
| PDF / imagens | Relatórios em HTML paginado → PDF (impressão do navegador / jsPDF); PNG do 2D e 3D | Relatórios fiéis à tela |
| Testes | Vitest (motor de cálculo) + Playwright (fluxos principais) | Cálculos críticos com testes unitários e casos de referência |

## 3. Modelo de dados (núcleo)

```
Projeto ─┬─ Premissa[]            (texto, valor rastreável, impacto)
         ├─ Documento[]           (arquivo original, tipo, revisão, só leitura)
         ├─ Edificacao[]          (sala de máquinas, subestação, terreno; campos PEND)
         ├─ Equipamento[]         (TAG, tipo, fabricante, modelo, potência, capacidade,
         │                         dimensões, peso, tensão, corrente, temperatura,
         │                         localização atual/proposta, condição, criticidade,
         │                         documentos, fotos, manutenção) — cada campo rastreável
         ├─ CircuitoFrigorifico[] (regime −10/−35 °C, água gelada; associação editável
         │                         de compressores, separador, bombas, consumidores)
         ├─ ConsumidorTermico[]   (câmara/túnel/processo, carga, temperaturas, tempos,
         │                         simultaneidade)
         ├─ Transformador[] / Barramento[] / QGBT[] / Circuito[] / Carga[]
         ├─ Elemento2D[]          (camada, geometria em m, vínculo a Equipamento)
         ├─ Cenario[]             (cópia do modelo + parâmetros: 3.000 t/mês, reserva 70 %)
         ├─ Calculo[]             (fórmula, entradas, premissas, resultado, alertas)
         ├─ Risco[]               (matriz P × S, medida, responsável, situação)
         ├─ ItemCAPEX[]           (disciplina, qtd, un, custo, fornecedor, data, prazo)
         └─ Atividade[]           (cronograma, dependências, janela de parada, contingência)
```

Valor rastreável:

```ts
type Valor = { v: number | null; un: string; classe: 'CONF'|'INF'|'DOC'|'EST'|'PEND'|'VAL';
               fonte?: string; data?: string; obs?: string }
```

## 4. Módulos e navegação

Barra lateral com os 11 módulos solicitados (Visão Geral, Inventário, Planta 2D, 3D, Refrigeração, Elétrica, Eficiência, Segurança, Alternativas, CAPEX, Execução) + **Pendências** (lista automática de todo campo PEND/VAL, com impacto) + **Relatórios**.

## 5. Motor de cálculo

Biblioteca separada (`/engine`), sem interface, 100 % testada. Funções iniciais:

- Elétrica: corrente trifásica, carregamento de transformador, divisão de carga em paralelo por impedância, curto-circuito simplificado no secundário (método das impedâncias), demanda com fatores de demanda/simultaneidade, FP e banco de capacitores.
- Frigorífica: balanço por regime (capacidade disponível × carga simultânea), redundância N+1, conversões de unidades. Capacidade dos compressores só com dados de fabricante (nunca estimada pela potência).
- Financeiro: VPL, TIR, payback simples e descontado — bloqueados enquanto faltarem tarifa, TMA e economias justificadas.

## 6. Hospedagem e entrega

Duas opções (decisão do usuário):

| Opção | Como | Prós | Contras |
|---|---|---|---|
| **Repositório GitHub + aplicação publicada como página privada** (recomendada) | Código versionado em repositório privado; cada fase gera uma versão publicada | Histórico, revisão, evolução para várias fases, possibilidade de rodar localmente na fábrica | Exige conectar o GitHub |
| Página única privada no Claude | Aplicação empacotada em uma página | Mais rápido, sem configuração | Difícil de manter com 11 módulos; sem histórico de código |

Em ambas, os dados do projeto ficam no navegador do usuário e podem ser exportados em arquivo JSON/Excel.

## 7. Próxima fase (3) após validação

Estrutura do projeto, modelo de dados, cadastro editável do inventário com selos de classificação, importação/exportação Excel e tela de Pendências, já carregados com o inventário do diagnóstico (`inventario_inicial.json`).
