# Feature Spec — Link Compartilhável de Simulação (Query Params)

> **Origem:** Item P0 #2 de [`backlog-ideias.md`](../backlog-ideias.md).  
> **Escopo:** Todas as 7 calculadoras do CaniveteFinanceiro (`juros-compostos`, `reserva-emergencia`, `imposto-de-renda`, `fundos-imobiliarios`, `financiamento`, `margem-de-lucro`, `regra-50-30-20`) + padrão para futuras ferramentas.  
> **Arquivos Centrais:** `src/utils/shareUrl.ts`, `src/styles/components.css` (`.share-toast`, `.btn.is-copied`) e controladores `*Main.ts`.

---

## 1. Objetivo

Permitir que qualquer usuário compartilhe exatamente a simulação que acabou de montar — enviando um único link por WhatsApp, Telegram ou e-mail — para que outra pessoa abra a calculadora **já preenchida e calculada**, mantendo o projeto **100% estático (sem banco de dados, sem backend, privacidade local)**.

---

## 2. Arquitetura (`src/utils/shareUrl.ts`)

O utilitário `setupShareUrl(options)` padroniza todo o fluxo:

1. **Serialização Limpa (`getParams`):**
   - Constrói a URL a partir de `window.location.origin + window.location.pathname` com `URLSearchParams`.
   - Omite campos vazios ou `null`/`undefined` para manter o link curto e legível.
2. **Cópia + Sincronização da Barra de Endereço:**
   - Copia o link via `navigator.clipboard.writeText` com fallback seguro via `<textarea>` temporária.
   - Sincroniza `window.history.replaceState` para que o usuário também possa copiar diretamente da barra do navegador.
   - Exibe feedback duplo: botão muda para estado `.is-copied` (*"Link copiado"*) por `2,4s` + toast discreto no canto inferior direito (`#canivete-share-toast`, oculto em `@media print`).
3. **Hidratação Automática na Abertura (`applyParams`):**
   - Ao abrir qualquer calculadora com query params válidos, preenche os campos (aplicando máscaras BRL/percentual e modo ativo), dispara o cálculo automaticamente e exibe toast discreto (*"Simulação carregada pelo link compartilhado"*).
4. **Limpeza da URL (`clearShareParamsFromUrl`):**
   - Ao clicar em **"Limpar"**, remove os query params da barra de endereço via `history.replaceState` para que recarregar a página não restaure dados antigos.
5. **Segurança SEO (Google Search Console):**
   - Todas as páginas mantêm `<link rel="canonical">` apontando exclusivamente para a URL limpa (sem query params), prevenindo duplicação de páginas indexadas.

---

## 3. Contrato de Query Params por Calculadora

| Calculadora | Parâmetros Suportados |
| :--- | :--- |
| **Juros Compostos** | `inicial`, `mensal`, `taxa`, `freq` (`monthly`\|`yearly`), `prazo`, `un` (`months`\|`years`), `tabela` (`months`\|`years`) |
| **Reserva de Emergência** | `perfil` (`clt`\|`servidor_publico`\|`autonomo`), `salario`, `custos`, `aporte`, `atual`, `tabela` (`months`\|`years`) |
| **Imposto de Renda (IRRF)** | `renda`, `dep`, `ensino`, `pensao`, `saude` |
| **Fundos Imobiliários (FIIs)** | `ticker`, `dy`, `cota`, `ini`, `mes`, `prazo` |
| **Financiamento Price** | `modo` (`prestacao`\|`juros`\|`meses`\|`financiado`), `meses`, `juros`, `prestacao`, `financiado` *(omite a variável alvo do modo ativo)* |
| **Margem de Lucro & Markup** | `modo` (`venda`\|`margem`\|`markup`), `qtd`, `custo`, `venda`, `pct` |
| **Regra 50/30/20** | `renda`, `fixos`, `var`, `inv` *(listas de gastos serializadas de forma compacta em JSON `[descricao, valor][]`)* |
