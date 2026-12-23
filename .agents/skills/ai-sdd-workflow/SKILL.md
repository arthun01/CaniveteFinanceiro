---
name: ai-sdd-workflow
description: >-
  Padrão de documentação AI-SDD do CaniveteFinanceiro para criar especificações
  em ai-sdd/features/, gerenciar o backlog único em ai-sdd/backlog.md e manter
  os índices sincronizados sem drift. Use ao planejar features, registrar ideias
  no backlog ou fechar entregas.
---

# AI-SDD Workflow — Specs & Backlog sem Drift

## Estrutura de `ai-sdd/`

- [`ai-sdd/README.md`](../../../ai-sdd/README.md) — Índice enxuto do sistema AI-SDD e catálogo de specs implementadas.
- [`ai-sdd/arquitetura.md`](../../../ai-sdd/arquitetura.md) — Visão de produto, arquitetura MPA e mapa de pastas para leitura humana.
- [`ai-sdd/backlog.md`](../../../ai-sdd/backlog.md) — **Backlog único priorizado (P0–P3)** de evoluções e novas calculadoras.
- `ai-sdd/features/<NN>-<slug>.md` — Especificação técnica/matemática de cada feature entregue ou em desenvolvimento.
- `ai-sdd/sources/` — Histórico original de concepção (**não modificar nem apagar**).

---

## Fluxo em 3 Momentos

### 1. Registrar uma Nova Ideia no Backlog
1. Abra [`ai-sdd/backlog.md`](../../../ai-sdd/backlog.md).
2. Adicione uma linha na **Matriz Rápida de Prioridades** (P0–P3, categoria, esforço, impacto).
3. Crie a subseção correspondente detalhando: proposta de valor, inputs, outputs/gráficos e sinergia com a plataforma.

### 2. Especificar uma Feature Antes de Implementar
1. Verifique o maior número atual em `ai-sdd/features/` e use o próximo (`<NN>` com dois dígitos, ex.: `16`).
2. Crie `ai-sdd/features/<NN>-<slug>.md` seguindo o modelo em [feature-spec-template.md](./references/feature-spec-template.md).
3. Documente fórmulas matemáticas explícitas, regras legais/de domínio, inputs, outputs, gráficos e recursos de plataforma integrados.

### 3. Fechamento Pós-Entrega (Anti-Drift)
Sempre que concluir uma feature, atualize em um único lote:
1. **`ai-sdd/features/<NN>-<slug>.md`**: marque `Status: Concluído em produção` e confirme que caminhos de arquivos e query params batem com o código real.
2. **`ai-sdd/backlog.md`**: marque o item como `*(Concluído)*` na matriz e na seção detalhada, linkando para a spec e os arquivos principais.
3. **`ai-sdd/README.md`**: adicione 1 linha concisa na lista de especificações implementadas.
4. **[`README.md`](../../../README.md)** *(somente se for nova calculadora ou recurso global de plataforma)*: adicione a linha na tabela **Ferramentas Disponíveis** ou **Recursos de Plataforma**.

## Regra Anti-Duplicação
- **Não** copie árvores inteiras de pastas, tokens CSS hexadecimais ou listas de código para dentro de specs ou `backlog.md` — referencie os arquivos reais do repositório.
- **Não** crie arquivos paralelos de roadmap/backlog; tudo entra em `ai-sdd/backlog.md`.
