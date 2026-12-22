# Feature Spec — Base Diária de FIIs (IFIX) & Autocomplete via GitHub Actions

> **Rota Impactada:** `/fundos-imobiliarios/`  
> **Arquivos Criados/Atualizados:** `scripts/fii-catalog.json`, `scripts/update-fiis-data.mjs`, `.github/workflows/update-fiis-data.yml`, `public/data/fiis.json`, `src/services/fiiCatalogService.ts`, `src/types/fii.ts`, `src/fiiMain.ts`, `fundos-imobiliarios/index.html`, `src/styles/components.css`, `package.json`.

---

## 1. Objetivo e Motivação

Permitir que o usuário do **Simulador de Fundos Imobiliários** selecione um fundo real da B3 (ex.: `MXRF11`, `HGLG11`, `XPML11`, `KNCR11`) e tenha os campos **Valor Atual da Cota** e **Dividend Yield Anual (DY 12m)** preenchidos automaticamente com dados de fechamento diário — mantendo o **custo zero (R$ 0)**, **arquitetura 100% estática no GitHub Pages**, **zero tokens expostos no cliente** e **edição manual livre**.

---

## 2. Arquitetura Estática (Zero Backend / Zero CORS)

Em vez de consultar APIs financeiras diretamente do navegador (o que geraria bloqueios de CORS, limites de requisições por IP/usuário e exposição de chaves), o projeto adota um pipeline de **dados estáticos pré-compilados**:

```
[GitHub Actions — 2ª a 6ª às 18h30 BRT]
        │
        ▼  node scripts/update-fiis-data.mjs
[Yahoo Finance v8 chart API (*.SA, range=1y, events=div)]
        │
        ▼  validação + preservação de fallback por ticker
[public/data/fiis.json (~12–18 KB)]
        │
        ├──► commit automático em `main` ([skip ci])
        └──► sync cirúrgico de `data/fiis.json` em `gh-pages`
                  │
                  ▼  fetch('../data/fiis.json') no navegador
       [/fundos-imobiliarios/ — Autocomplete instantâneo]
```

### Garantias Operacionais
- **Zero dependências externas no script:** usa apenas `fetch` nativo do Node.js (Node 20+).
- **Resiliência contra falhas parciais:** se um ticker individual falhar num dia, o script preserva a última cotação válida existente em `public/data/fiis.json`. Se menos de 70% do catálogo responder com sucesso, o arquivo não é sobrescrito.
- **Sanitização de dados:** valida `price > 0`, soma os até 12 últimos proventos dos últimos 370 dias e limita outliers absurdos (`dy12m` entre `0%` e `40%`) para evitar distorções pontuais de feed.
- **Deploy cirúrgico no `gh-pages`:** a Action atualiza apenas `data/fiis.json` na branch `gh-pages`, garantindo que o site publicado receba cotações diárias sem disparar deploy acidental de código em desenvolvimento na `main`.
- **Fallback silencioso no cliente:** se o navegador estiver offline ou o JSON falhar, o simulador continua 100% funcional para digitação manual.

---

## 3. Contrato de Dados (`public/data/fiis.json`)

```json
{
  "updatedAt": "2026-12-22T16:30:00.000Z",
  "source": "B3 / Yahoo Finance (fechamento diário)",
  "count": 60,
  "fiis": [
    {
      "ticker": "MXRF11",
      "name": "Maxi Renda",
      "segment": "Papel (CRI)",
      "price": 8.57,
      "dy12m": 13.82,
      "lastDividend": 0.095,
      "dividends12m": 1.18
    }
  ]
}
```

### Tipos TypeScript (`src/types/fii.ts`)
- `FiiMarketQuote`: `{ ticker, name, segment, price, dy12m, lastDividend, dividends12m }`
- `FiiCatalogData`: `{ updatedAt, source, count, fiis: FiiMarketQuote[] }`

---

## 4. Experiência de Usuário (Combobox & Transparência)

1. **Campo de Ticker com Combobox Acessível (`role="combobox"`):**
   - Ao focar no campo vazio, exibe os fundos mais populares/líquidos da B3.
   - Ao digitar, filtra instantaneamente por **ticker**, **nome** ou **segmento** (normalizado sem acentos, priorizando prefixo exato de ticker).
   - Navegação completa por teclado: `ArrowDown`, `ArrowUp`, `Enter` para aplicar, `Escape` para fechar.
   - Cada item exibe: Ticker em destaque, Nome amigável, badge de Segmento, Preço da Cota (`R$`) e DY 12m (`% a.a.`).
2. **Preenchimento Automático + Recálculo Imediato:**
   - Selecionar um fundo preenche `fii-ticker`, `fii-valor-cota` (com máscara BRL) e `fii-dy` (sincronizando também o slider tátil 60fps), disparando `runCalculation()`.
   - O motor matemático `src/services/fiiCalculator.ts` permanece **100% puro e inalterado**.
3. **Selo Discreto de Transparência (`#fii-quote-pill`):**
   - Exibido abaixo do campo quando um fundo da base é selecionado:
     - `Maxi Renda · Papel (CRI) · Fechamento 22/12 · Últ. div. R$ 0,10`
   - Se o usuário editar manualmente o **Valor da Cota** ou o **DY Anual** depois de selecionar o FII, o selo sinaliza `Valores editados` e oferece um botão minimalista **Restaurar cotação** (1 clique).
4. **Integração com Chips de Exemplos Rápidos:**
   - Os presets (`MXRF11`, `HGLG11`, `KNCR11`) puxam automaticamente a cotação e DY atualizados do `fiis.json` quando disponíveis, mantendo fallback estático caso offline.
5. **Compatibilidade com Link Compartilhável e Impressão:**
   - Parâmetros da URL (`?ticker=MXRF11&dy=...&cota=...`) têm prioridade absoluta na abertura da página e nunca são sobrescritos pela base diária.
   - Em `@media print`, o dropdown e o botão de restaurar ficam ocultos.

---

## 5. Atualização Manual Local

Para atualizar a base localmente a qualquer momento:

```bash
npm run update:fiis
```

No GitHub, também é possível executar manualmente pela aba **Actions → Atualizar Base Diária de FIIs → Run workflow**.
