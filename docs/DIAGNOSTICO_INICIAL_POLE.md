# DIAGNÓSTICO INICIAL — Modernização da Sala de Máquinas e Subestação · Pole Alimentos

| Campo | Valor |
|---|---|
| Documento | DIAGNOSTICO_INICIAL_POLE.md |
| Revisão | R2 — dados da planta confirmados pelo usuário; demanda de 1.315 kW; terreno lido do DWG |
| Data | 21/12/2026 |
| Fase | 1 — Inspeção dos arquivos e diagnóstico |
| Situação | **Não é documento executivo.** Ferramenta de apoio à engenharia; exige revisão e aprovação de profissional habilitado. |

### Legenda de classificação dos dados

| Código | Significado |
|---|---|
| **CONF** | Confirmado (medido ou verificado em campo/documento oficial) |
| **INF** | Informado pelo usuário (briefing de 21/12/2026) |
| **DOC** | Extraído de documento existente (indicado a fonte) |
| **EST** | Estimado / calculado a partir de outros dados — não usar como dado real |
| **PEND** | Pendente de levantamento |
| **VAL** | Necessita validação técnica |

> Nenhum dado deste documento está classificado como CONF: até agora não houve medição de campo nem documento oficial (planta, placa de equipamento, memorial) disponível.

---

## 1. Inspeção dos arquivos disponíveis

### 1.1 O que foi procurado

| Local inspecionado | Resultado |
|---|---|
| Pasta de arquivos do projeto | Vazia no início. A planta foi depois localizada no computador do usuário (ver 1.2). |
| Repositório de código | Nenhum repositório vinculado ao projeto. |
| Artefatos anteriores do usuário (44 itens) | Lidos como material de referência. Apenas um contém dados técnicos da sala de máquinas: **"Plano de Melhoria da Amônia"** (posição 07/10/2026). Os demais tratam de escalas, PCM, OS, orçamento, compras e outros assuntos sem dados de layout ou elétricos. |

### 1.2 Planta industrial (atualizado na R1)

A planta foi localizada no computador do usuário, em `Documentos\COISAS DO CLAUDE\MELHORIA SAP\SIDA - SISBI` (acesso somente leitura; originais não alterados).

| Arquivo | Conteúdo | Formato |
|---|---|---|
| SIE221_A_PLANTA_BAIXA_COM_EQUIPAMENTOS.pdf | 12 folhas; folha 2 = prancha 04/28 R01 "Planta Produção" (1/100), com **sala de máquinas, subestação, sala de compressores e CCM** | PDF vetorial (texto e cotas extraíveis) |
| SIE221_B_PLANTA_DE_SITUAÇÃO.pdf | Implantação geral (3 folhas) | PDF vetorial |
| SIE221_C / D / E | Hidrossanitário, fachadas e cortes, fluxos | PDF vetorial |
| PLANTA_ARQ…04DE28_R01 / 07DE28_R01 | Pranchas 04 e 07 em A1 (07 gerada pelo AutoCAD 2022) | PDF vetorial |
| MTSE_POLE_AJUSTADO_R01.pdf | Memorial técnico (quadro de salas, áreas, pé-direito, equipamentos) | PDF |
| ASSINADOS - 02.12\ | Versões assinadas dos SIE221 A–E | PDF |

Responsável técnico das pranchas: Arq. Ramon Paiva Cardoso, nov/2026. Documento de **registro sanitário (SIDA/ADAGRI)**, não projeto frigorífico ou elétrico: posição de equipamentos é indicativa.

Também existem **DWG originais** em `Documentos\01 Projetos CAD` (ex.: `02-PLANTA-GERAL_PA_POLE-ALIMENTOS rev.zametal.dwg`, `13-PLANTA-DE-EQUIP_PA_POLE-ALIMENTOS.dwg`, `GERAL COM NUMERAÇÃO DE EQUIPAMENTOS.dwg`). **Estratégia recomendada:** usar o DWG convertido para DXF como base dimensional da aplicação, e os PDFs SISBI como referência de revisão R01. E existe um estudo 3D anterior (`COISAS DO CLAUDE\sala-amonia-3d`) baseado na SIE221_A, em que RI, separador, bombas e painel estão em posições **estimadas**; não será usado como fonte dimensional.

Recorte da planta: `recorte_SIE221A_sala_maquinas_subestacao.png`.

### 1.3 Dados extraídos da planta SIE221_A (prancha 04/28 R01) e do MTSE — DOC

| Ambiente | Área | Pé-direito | Observação |
|---|---:|---:|---|
| Sala de máquinas (interna) | 121,07 m² | 6,50 m (MTSE) | Telhado aparente. Contém os 4 compressores alternativos (item 50) |
| Faixa externa coberta, ao norte da sala | não cotada como sala | — | 2 reservatórios (48), 2 compressores parafuso (49), 3 módulos retangulares não identificados |
| Monitoramento da sala de máquinas | 6,79 m² | — | Porta P03 |
| Sala de compressores | 30,41 m² | a conferir | Sem linha no MTSE original |
| Centro de controle de motores (CCM) | 30,89 m² | 3,50 m | Isopainel |
| Subestação | 70,99 m² | 4,50 m | 4 transformadores (item 47) em baias; porta P07 2,50 × 2,10 m |
| Corredor da subestação | 89,98 m² | a conferir | Faz a ligação com a produção |

Equipamentos na legenda do MTSE / planta: item 47 **4 × transformador 300 kVA**; item 48 **2 × reservatório de amônia 4.000 kg**; item 49 **2 × compressor parafuso**; item 50 **4 × compressor alternativo**.

Cotas lidas no recorte: baias dos transformadores 1,55 / 1,96 / 2,14 / 1,83 / 1,99 m; trecho com compressor parafuso 7,54 m; afastamento de 3,40 m na faixa norte. Medição pela escala gráfica (cota de 7,54 m como referência) indica que o **envelope de 18 × 12,85 m informado corresponde à sala interna mais a faixa externa coberta** com reservatórios e parafusos (EST, a confirmar no DWG).

Estratégia de importação por formato (para quando o arquivo chegar):

| Formato | Estratégia | Fidelidade |
|---|---|---|
| **DXF** (preferido) | Leitura direta na aplicação (parser DXF), preservando camadas, unidades e coordenadas reais. | Alta — vetorial, em escala |
| **DWG** | Converter para DXF (ex.: ODA File Converter, gratuito, ou "Salvar como DXF" no AutoCAD/BricsCAD) e importar o DXF. Navegadores não leem DWG nativamente. | Alta, após conversão |
| **PDF vetorial** (exportado do CAD) | Usar como imagem de fundo calibrada por duas cotas conhecidas; extração vetorial parcial possível. | Média |
| **PDF digitalizado / imagem / foto** | Imagem de fundo calibrada manualmente por cota de referência; todo elemento desenhado sobre ela fica marcado como EST. | Baixa |
| **IFC / RVT** (se houver BIM) | IFC pode ser lido no 3D; RVT exige exportação para IFC. | Alta |

**Pedido ao usuário:** enviar a planta em **DXF ou DWG** (versão AutoCAD 2018 ou anterior, se possível), em metros ou milímetros, com indicação da unidade. Se só houver PDF, enviar o PDF exportado do CAD, não digitalizado.

---

## 2. Informações confirmadas e informadas

### 2.1 Contexto produtivo — INF

| Item | Valor | Classe |
|---|---:|---|
| Produção atual | ≈ 2.200 t/mês | INF |
| Meta de produção | 3.000 t/mês | INF |
| Crescimento produtivo | 3.000 / 2.200 − 1 = **36,36 %** (conferido) | INF / EST (cálculo) |
| Reserva de capacidade a estudar | 70 % sobre a demanda atual **medida** | INF (premissa) |

### 2.2 Sala de máquinas existente — INF

| Item | Valor | Classe |
|---|---:|---|
| Comprimento | 18,00 m | INF |
| Largura | 12,85 m | INF |
| Altura | 8,00 m | INF |
| Área | 18 × 12,85 = **231,3 m²** (conferido) | INF |
| Volume bruto | 18 × 12,85 × 8 = **1.850,4 m³** | EST (cálculo) |
| Terreno para nova edificação | Próximo à manutenção e à subestação atual | INF — **dimensões PEND** |

### 2.3 Subestação — INF

| Item | Valor | Classe |
|---|---|---|
| Tensão primária | 13,8 kV | INF |
| Tensão secundária | 380 V | INF |
| Tipo | Transformadores a óleo | INF |
| Quantidade | 5 (4 abrigados + 1 aéreo na administração) | INF |
| Potências **atuais** de cada transformador | — | **PEND** (o briefing informa apenas as potências **planejadas**) |

---

## 3. Equipamentos identificados (inventário preliminar)

### 3.1 Compressores

| TAG | Fabricante | Modelo | Regime | Potência | Classe |
|---|---|---|---|---:|---|
| MAY-01 | Mayekawa | PEND | −35 °C | 150 CV | INF |
| MAY-02 | Mayekawa | PEND | −35 °C | 125 CV | INF |
| MAY-03 | Mayekawa | PEND | −10 °C | 275 CV | INF |
| SAB-01 | Sabroe | 106E | Flexível (−10 / −35 °C) | 100 CV | INF |
| SAB-02 | Sabroe | 108L | Flexível (−10 / −35 °C) | 100 CV | INF |
| SAB-03 | Sabroe | 108L | Flexível (−10 / −35 °C) | 100 CV | INF |
| SAB-04 | Sabroe | 108L | Flexível (−10 / −35 °C) | 100 CV | INF |

- Os quatro Sabroe estão operacionais e usualmente operam 2 em −10 °C e 2 em −35 °C. A associação será **editável** na aplicação, não fixa.
- Potências acima são as informadas; não se sabe se é potência do motor elétrico (placa) ou potência no eixo. **VAL**.
- Capacidade frigorífica (kW ou kcal/h) de cada compressor nas condições de projeto: **PEND** (requer ficha do fabricante ou seleção pelo software Mayekawa/Sabroe, com temperaturas de evaporação e condensação).

### 3.2 Demais equipamentos

| Equipamento | Qtd | Dados informados | Classe | Faltando |
|---|---:|---|---|---|
| Condensador evaporativo | 2 | 2.000.000 kcal/h em conjunto (≈ 2.326 kW ≈ 661 TR) | INF / EST (conversão) | Fabricante, modelo, condição de rating (TBU, Tcond), potência de ventiladores e bombas, dimensões, peso |
| Bomba de amônia | 4 | 2 em −10 °C, 2 em −35 °C | INF | Fabricante, vazão, altura manométrica, potência, taxa de recirculação |
| Reservatório de líquido | 3 | 4.000 L cada (12.000 L geométricos) | INF | Dimensões, pressão de projeto, PMTA, categoria NR-13, prontuário, data da última inspeção |
| Separador de líquido | 2 | 1 por regime; ≈ 3 m de altura × 1 m de diâmetro (a confirmar) → ≈ 2,36 m³ geométricos cada | INF / VAL | Confirmar dimensões, PMTA, categoria NR-13 |
| Skid de água gelada | 1 | TecSul | INF | Modelo, capacidade, potência, dimensões |
| Coletores de distribuição NH₃ | — | Na sala de máquinas, com distribuição pelo teto da fábrica | INF | Traçado, diâmetros, número de ramais |
| Transformadores | 5 | Ver seção 4 | INF | Placas, impedância, grupo de ligação, ano, ensaios de óleo |

Condensadores estão instalados sobre a estrutura dos reservatórios (INF). Impacto: qualquer remanejamento dos reservatórios envolve a estrutura de apoio dos condensadores, e vice-versa. Verificar capacidade estrutural (VAL).

---

## 4. Informações extraídas de documentos existentes (DOC)

Fonte: artefato **"Plano de Melhoria da Amônia"**, posição 07/10/2026, elaborado após o vazamento de agosto de 2026.

| Informação | Valor no documento | Observação |
|---|---|---|
| Carga de amônia do sistema | ≈ 5.000 L de NH₃ | DOC — estimativa; confirmar (massa em kg é o dado relevante para normas) |
| Exaustão de emergência em projeto | 3 exaustores axiais de 18.000 m³/h (52.000 m³/h), lavador d'água, venezianas ≈ 12 m², painel independente | DOC — item 21, em andamento, R$ 135–240 mil estimados |
| Separador de líquido −35 °C | Substituição prevista (equipamento > 15 anos) | DOC — item 8, em aprovação, R$ 17 mil |
| RI −10 °C | Substituição prevista | DOC — item 9, em aprovação |
| Coletores de líquido −35 °C, degelo e −10 °C | Substituição em andamento / prevista | DOC — itens 15, 16, 20 |
| Tubulações −35 °C (câmara 03, túneis 01 e 02) | > 15 anos; trocas concluídas ou previstas | DOC — itens 1, 6, 7 |
| Detectores fixos de NH₃ | Fase 1 em andamento (R$ 60 mil); fase 2 ≈ R$ 240 mil | DOC — item 10 |
| Sistema de pânico da sala de máquinas | Em andamento; **não deve desligar a exaustão** | DOC — item 11 |
| Inspeção ultrassônica de reservatórios / tubulações | Reservatórios concluídos (a confirmar); tubulações atrasadas | DOC — itens 4 e 5 |
| Evaporadores antigos | Masseira, Embutimento, Câmara MP, Sala ADM Produção | DOC — item 22 |

**Implicação direta para este projeto:** há investimentos em curso na sala existente (exaustão, coletores, separador, RI). Se a Alternativa B (nova sala) for escolhida, parte deles pode ser **reaproveitável** (separador, RI, detectores) e parte **perdida** (exaustão, chaminés e venezianas instaladas no prédio atual). O estudo de alternativas deve tratar esses itens explicitamente.

---

## 5. Inconsistências encontradas

| # | Inconsistência | Detalhe | Ação necessária |
|---|---|---|---|
| I-01 | **Soma das potências dos compressores** | Mayekawa 150 + 125 + 275 = 550 CV; Sabroe 4 × 100 = 400 CV; **total = 950 CV**, e não 850 CV como informado. Diferença de 100 CV (≈ 74 kW). | Confirmar placas. Possíveis causas: um Sabroe sem motor de 100 CV, MAY-03 de 175 CV, ou 850 CV refere-se a outra base (ex.: sem reserva). |
| I-02 | **Largura da sala** | O briefing informa 12,85 m; o Plano de Melhoria da Amônia usa 12 m (volume 1.728 m³). Com 12,85 m o volume é 1.850,4 m³ e os 52.000 m³/h resultam em ≈ 28,1 trocas/h, e não 30. | Medir em campo. Revisar o dimensionamento da exaustão (item 21) com a medida correta e com o critério normativo adotado (ver 7.3). |
| I-03 | **Potências atuais × planejadas** | O briefing só traz a configuração **planejada** dos transformadores (1.700 kVA). Não está claro se 1.700 kVA já existem ou se haverá troca/repotenciação. | Informar placas atuais de TR-01 a TR-05. |
| I-04 | **Paralelismo 3 × 300 kVA** | Paralelo exige mesma relação de transformação e tapes, mesmo grupo de ligação (defasamento), impedâncias percentuais próximas e mesma sequência de fases. Sem as placas não há como validar. | Placas e relatórios de ensaio dos três transformadores. |
| I-05 | **Carga de NH₃ × volume dos vasos** | 3 reservatórios × 4.000 L + 2 separadores ≈ 16.700 L geométricos, contra ≈ 5.000 L de carga indicada. Não é necessariamente erro (vasos não operam cheios), mas a carga em **kg** precisa ser confirmada. | Inventário de carga (kg) por vaso e por circuito. |
| I-06 | **Natureza da potência** | "CV" informado pode ser potência do motor ou do compressor no eixo. | Confirmar com placa do motor (kW, V, A, FP, rendimento). |
| I-07 | **Dimensões dos separadores** | Informadas como "a confirmar". | Medir ou obter desenho do fabricante. |
| I-08 | **Número de compressores** (planta) | Planta e MTSE mostram **6** compressores (2 parafuso + 4 alternativos); o briefing informa **7** (3 Mayekawa + 4 Sabroe). Provável que um Mayekawa não esteja desenhado (ou esteja na "sala de compressores" de 30,41 m²). | Confirmar a localização física de MAY-01, 02 e 03. |
| I-09 | **Reservatórios** (planta) | Planta: **2 × 4.000 kg**. Briefing: **3 × 4.000 L**. 4.000 kg de NH₃ líquido ocupam ≈ 6.100 L a −10 °C (massa específica ≈ 652 kg/m³), portanto litros e kg não são equivalentes. | Confirmar quantidade e capacidade pela placa / prontuário NR-13. |
| I-10 | **Pé-direito da sala** | MTSE: 6,50 m. Briefing: 8 m. Com 121,07 m² × 6,50 m, o volume interno é ≈ 787 m³, muito menor que os 1.728–1.850 m³ usados até agora. | **Crítico para a exaustão de emergência (item 21 do Plano da Amônia):** confirmar se o volume ventilado é só a sala interna. |
| I-11 | **Área da sala** | 18 × 12,85 = 231,3 m² (briefing) contra 121,07 m² da sala interna na planta. Ver 1.3: os 231,3 m² parecem incluir a faixa externa coberta. | Confirmar no DWG. |
| I-12 | **Transformadores atuais** | Planta: 4 × 300 kVA na subestação (1.200 kVA). Planejado: 500 + 3 × 300 kVA (1.400 kVA). Ou seja, o plano implica **substituir um 300 kVA por 500 kVA** (ou acrescentar). | Confirmar com o usuário. Resolve parcialmente I-03. |
| I-13 | **Condensadores** | Briefing: 2 condensadores sobre os reservatórios. Na planta, sobre os reservatórios não há condensador desenhado; há 3 módulos retangulares a leste. | Identificar os 3 módulos e a posição real dos condensadores. |

---

## 6. Informações faltantes e impacto da ausência

### 6.1 Prioridade 1 — bloqueiam o estudo

| Dado | Impacto se faltar |
|---|---|
| DWG convertido para DXF (planta geral) | PDF SISBI permite leitura, mas a base dimensional precisa do DWG. |
| Dimensões do terreno da nova edificação | Impossível avaliar Alternativa B e C. |
| **Demanda elétrica medida** (memória de massa da concessionária, 12 meses, ou faturas com demanda registrada e FP) | Sem base para o Cenário 2 (reserva de 70 %) e para carregamento dos transformadores. |
| **Carga térmica por consumidor** (câmaras, túneis, antecâmaras, processo, água gelada) com temperaturas, produto, tempos de congelamento e simultaneidade | Sem base para o Cenário 1. A tonelagem mensal **não** permite dimensionar a capacidade frigorífica. |
| Placas dos transformadores | Sem análise de paralelismo, curto-circuito e perdas. |

### 6.2 Prioridade 2 — necessários para dimensionamento preliminar

- Fichas técnicas dos compressores (modelo, deslocamento, capacidade nas condições reais, controle de capacidade, tipo de motor e partida).
- Temperaturas de evaporação e condensação de operação real; registros de pressão de sucção e descarga.
- Dados dos condensadores (rating, TBU de projeto local, potência de ventiladores e bombas d'água).
- Dados das bombas de NH₃ (vazão, AMT, potência, taxa de recirculação).
- Diagrama unifilar atual (mesmo que à mão) e lista de QGBTs com localização e cargas.
- Estudo de curto-circuito / dados da concessionária (nível de curto no ponto de entrega).
- Malha de aterramento e SPDA: laudos existentes.
- Isométricos ou croqui das tubulações de sucção, descarga, líquido e degelo; diâmetros e comprimentos.
- Prontuários NR-13 dos vasos de pressão.
- Laudo de análise de óleo dos transformadores.

### 6.3 Prioridade 3 — para CAPEX e viabilidade

- Tarifa de energia (modalidade, demanda contratada, ponta/fora ponta).
- Taxa mínima de atratividade da empresa, horizonte de análise.
- Cotações de fornecedores.
- Restrições de parada da produção (janelas possíveis).

---

## 7. Premissas de engenharia (para validação)

### 7.1 Interpretação dos cenários

- **Cenário 1 — 3.000 t/mês:** a carga frigorífica e elétrica futura será calculada por consumidor (novas câmaras, túneis, linhas), **não** multiplicando a carga atual por 1,3636. Parte da carga é fixa (transmissão por paredes, iluminação, infiltração) e não cresce com a produção; parte é proporcional (carga de produto) e pode crescer mais que a produção se o mix mudar para produtos congelados.
- **Cenário 2 — reserva de 70 %:** interpretado como **capacidade disponível ≥ 1,7 × demanda atual medida** (máxima simultânea), por sistema (−10 °C, −35 °C, elétrico). Isso não implica 70 % a mais em todos os equipamentos: um equipamento com folga atual pode já cobrir parte. **VAL** — confirmar se a reserva deve ser aplicada à demanda máxima, à média ou à potência instalada.
- Para cada cenário, a aplicação mostrará: capacidade atual disponível (considerando reserva N+1 ou não), demanda, déficit/folga, e equipamentos afetados.

### 7.2 Critérios preliminares (ajustáveis na aplicação)

| Critério | Valor inicial proposto | Classe |
|---|---|---|
| Conversão CV → kW | 1 CV = 0,7355 kW | Fato físico |
| Conversão kcal/h → kW | 1 kcal/h = 1,163 W | Fato físico |
| Corrente nominal BT | I = S / (√3 × 380 V) | Fórmula |
| Redundância frigorífica | N+1 por regime (maior compressor fora) | VAL |
| Carregamento máximo de transformador em regime | ≤ 80–90 % da nominal (a definir) | VAL |
| Fator de potência de referência | ≥ 0,92 (limite regulatório da ANEEL para cobrança de excedente reativo) | VAL — confirmar com contrato |

### 7.3 Normas a avaliar (versões a verificar antes de citar exigências)

| Norma | Escopo | Observação |
|---|---|---|
| NR-10 | Segurança em instalações elétricas | Aplicável |
| NR-12 | Segurança em máquinas | Aplicável a compressores, bombas, acionamentos |
| NR-13 | Vasos de pressão e tubulações | Aplicável a reservatórios, separadores, tubulações de NH₃. Categoria de cada vaso: PEND |
| NR-36 | Abate e processamento de carnes | Verificar aplicabilidade à unidade (requisitos sobre amônia e sala de máquinas) |
| NR-20 | Inflamáveis e combustíveis | **Aplicabilidade a confirmar** para amônia |
| ABNT NBR 16069 | Segurança em sistemas frigoríficos | Principal norma nacional para R-717; verificar edição vigente no catálogo ABNT |
| ABNT NBR 5410 | Instalações elétricas de BT | Aplicável |
| ABNT NBR 14039 | Instalações elétricas de MT (1,0 a 36,2 kV) | Aplicável à subestação 13,8 kV |
| ABNT NBR 5419 | Proteção contra descargas atmosféricas | Aplicável (SPDA) |
| IIAR 2 / IIAR 9 (referência internacional) | Projeto de sistemas com amônia / requisitos mínimos de segurança | Referência de boas práticas; não obrigatória no Brasil salvo exigência contratual |
| Normas da concessionária local | Padrão de entrada e subestação | Obter versão atual com a concessionária |
| Instruções técnicas do Corpo de Bombeiros (CE) | Incêndio e pânico | Verificar IT aplicável a câmaras frigoríficas / amônia |

Nenhuma exigência normativa específica (distâncias, taxas de ventilação, limites) será incluída na aplicação sem a citação da norma, do item e da edição consultada.

---

## 8. Riscos iniciais

| # | Risco | Causa | Consequência | P | S | Nível |
|---|---|---|---|---|---|---|
| R-01 | Vazamento de NH₃ durante a transição | Interligação de sala nova com tubulação existente envelhecida (> 15 anos) | Intoxicação, evacuação, parada | M | A | **Alto** |
| R-02 | Interrupção da refrigeração na transferência | Corte simultâneo de circuitos sem by-pass | Perda de produto, parada | M | A | **Alto** |
| R-03 | Dimensionamento errado da expansão | Uso de tonelagem em vez de carga térmica | Sub ou superdimensionamento, CAPEX perdido | A | M | **Alto** |
| R-04 | Paralelismo inadequado dos 3 × 300 kVA | Impedâncias ou grupos diferentes | Correntes de circulação, sobreaquecimento, desarmes | M | M | Médio |
| R-05 | Aumento do nível de curto-circuito | Paralelismo eleva a corrente de falta no barramento BT | Disjuntores sem capacidade de interrupção, arco elétrico | M | A | **Alto** |
| R-06 | Exaustão de emergência subdimensionada | Volume da sala calculado com 12 m em vez de 12,85 m | Concentração acima do previsto em vazamento | M | A | **Alto** |
| R-07 | Investimentos em curso perdidos | Obras de exaustão no prédio atual se a sala for transferida | CAPEX não recuperável | M | M | Médio |
| R-08 | Estrutura dos condensadores sobre reservatórios | Interdependência estrutural | Remanejamento mais complexo; risco na manutenção dos vasos | M | M | Médio |
| R-09 | Prazos de fornecimento | Transformadores, compressores e vasos têm prazos longos | Atraso de cronograma | A | M | **Alto** |
| R-10 | Decisões com dados não confirmados | Dados INF usados como reais | Erro de projeto | M | A | **Alto** |

P = probabilidade, S = severidade (B/M/A). Avaliação qualitativa preliminar, a ser refeita na matriz de riscos (Módulo 08).

---

## 9. Plano de desenvolvimento

| Fase | Entrega | Depende de |
|---|---|---|
| 1 — Diagnóstico | Este documento + inventário inicial (JSON) | — **concluída, aguardando validação** |
| 2 — Arquitetura | `ARQUITETURA_PROPOSTA.md` (já entregue em rascunho) | Validação do usuário |
| 3 — Banco de dados e inventário | Cadastro editável com classificação de dados, importação/exportação Excel | Fase 2 validada |
| 4 — Layout 2D | Editor por camadas, importação DXF, medição, interferências | **Planta em DXF/DWG** |
| 5 — Visualização 3D | Three.js, atual × futuro | Fase 4 + dimensões de equipamentos |
| 6 — Engenharia frigorífica e elétrica | Circuitos, unifilar, cargas, correntes | Dados das seções 6.1 e 6.2 |
| 7 — Capacidade e eficiência | Cenários 1 e 2, consumo específico | Demanda medida + carga térmica |
| 8 — CAPEX e viabilidade | Orçamento, VPL, TIR, payback (só com premissas) | Cotações, tarifa, TMA |
| 9 — Relatórios | PDF, Excel, imagens, apresentação para diretoria | Fases anteriores |
| 10 — Testes e documentação | Verificação de cálculos, manual | — |

### Próximos passos imediatos

1. Usuário valida este diagnóstico e as premissas da seção 7.
2. Usuário envia a planta (DXF/DWG) e os dados de prioridade 1.
3. Esclarecer I-01 (850 × 950 CV) e I-02 (12 × 12,85 m).
4. Iniciar a Fase 3 após validação da arquitetura.


## 10. Atualização R2 (21/12/2026)

### 10.1 Confirmado pelo usuário
Os dados da planta da seção 1.3 foram confirmados por Seymon: sala de máquinas interna 121,07 m² com pé-direito 6,50 m, subestação com 4 × 300 kVA, 6 compressores (2 parafuso + 4 alternativos), 2 reservatórios de 4.000 kg. Esses itens passam a **CONF**. A potência dos compressores (850 × 950 CV, I-01) continua em aberto.

### 10.2 Demanda da concessionária — 1.315 kW (INF)

| Grandeza | Cálculo | Resultado | Classe |
|---|---|---:|---|
| Potência aparente equivalente | 1.315 kW / FP 0,92 | ≈ 1.429 kVA | EST (FP não medido) |
| Transformadores existentes | 4 × 300 (principal) + 300 (adm.) | 1.500 kVA | CONF / INF |
| Carregamento equivalente | 1.429 / 1.500 | ≈ 95 % | EST |
| Somente subestação principal | 1.429 / 1.200 | ≈ 119 % | EST — só vale se toda a demanda passar pela principal |
| Configuração planejada | 500 + 3 × 300 + 300 | 1.700 kVA → ≈ 84 % | EST |
| Cenário 2 (1,7 × demanda) | 1,7 × 1.315 kW | 2.236 kW ≈ 2.430 kVA | EST — **supera em ≈ 43 % os 1.700 kVA planejados** |

**Ressalva crítica:** é preciso saber se 1.315 kW é a **demanda contratada** ou a **demanda máxima registrada**. Se for contratada, a máxima real pode ser menor, e o carregamento cai. Também é preciso saber se o transformador da administração está no mesmo ponto de medição. Sem isso, os números acima são indicativos e não servem para dimensionar.

### 10.3 Terreno — leitura do DWG `02-PLANTA-GERAL_PA_POLE-ALIMENTOS rev.zametal.dwg` (EST)
DWG convertido para DXF (LibreDWG), unidades em metros. Coordenadas e medidas extraídas da geometria; **a revisão deste DWG é anterior às pranchas SISBI R01 e não tem cotas do terreno livre: confirmar em campo.**

| Elemento | Dimensões aproximadas | Observação |
|---|---|---|
| Bloco Manutenção | ≈ 21 × 19 m (envelope com projeção ≈ 27 × 20 m) | Ao norte da sala de máquinas |
| Afastamento Manutenção → faixa norte da sala de máquinas | ≈ 8 a 9 m | Provável via de circulação |
| Área a oeste da Manutenção, ao norte da subestação | ≈ 37 × 30 m (≈ 1.100 m² brutos) | **Na planta de situação SIE221_B essa área é estacionamento com arborização.** Não é terreno livre sem decisão de remanejar vagas |
| Lote (SIE221_B, prancha 02/28) | ≈ 194,7 × 183,2 m | Cotas externas da implantação |

Pendente: o usuário indicar qual área é a pretendida para a nova sala de máquinas e a nova subestação.

---

*Documento gerado como apoio à engenharia. Não substitui projeto assinado por profissional habilitado (ART).*
