# Pole · Engenharia de utilidades

Ferramenta de apoio à engenharia para a modernização da **sala de máquinas de refrigeração com amônia** e da **subestação elétrica** da Pole Alimentos (Maracanaú/CE).

> Ferramenta de apoio. Nada gerado aqui é projeto executivo ou liberado para construção sem revisão e ART de profissional habilitado.

## Estado

| Fase | Situação |
|---|---|
| 1 — Inspeção e diagnóstico | Concluída · `docs/DIAGNOSTICO_INICIAL_POLE.md` (R2) |
| 2 — Arquitetura | Concluída · `docs/ARQUITETURA_PROPOSTA.md` |
| 3 — Banco de dados e inventário | **Em validação** |
| 4 a 10 | Não iniciadas |

## Fase 3 — o que existe

- **Modelo de dados rastreável** (`src/domain`): todo valor tem valor, unidade, classe (CONF, INF, DOC, EST, PEND, VAL) e fonte.
- **Inventário inicial** com 23 equipamentos (7 compressores, condensadores, bombas, vasos, skid e 5 transformadores), carregado a partir do diagnóstico e da planta SISBI confirmada.
- **Inventário editável**: busca, filtro por disciplina, painel de edição de cada campo com classe e fonte, regime editável para os Sabroe.
- **Excel**: exportação e importação (`.xlsx`) no mesmo formato, com 4 colunas por campo rastreável.
- **Pendências**: lista automática de todo campo PEND ou VAL, com o impacto da ausência.
- **Áreas e terreno**: campos editáveis da sala atual, da subestação e do terreno da nova edificação.
- **Motor de cálculo** (`src/engine`): cada resultado traz fórmula, entradas, premissas, limitações e alertas, e herda a pior classe das entradas. Entrada pendente bloqueia o resultado.
- **Persistência local** no navegador (IndexedDB), com salvar e abrir o projeto em `.json`.

## Uso

```bash
npm install
npm run dev      # desenvolvimento
npm test         # testes do motor de cálculo e do Excel
npm run build    # versão de produção em dist/
```

## Pilha

React 19 + TypeScript + Vite · Zustand · Dexie (IndexedDB) · ExcelJS · Vitest.
Próximas fases: Konva (2D), Three.js (3D), importação de DXF.
