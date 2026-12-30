# 🔍 Feature Spec — SEO Técnico, Metadados & Indexação nos Buscadores

> **Origem:** Baseado em [`sources/ideia-indexacao-google-search.md`](../sources/ideia-indexacao-google-search.md).  
> **Domínio Canônico:** `https://canivetefinanceiro.com.br/`  
> **Evolução Recente:** Ver [`18-otimizacao-seo-dominio-proprio.md`](./18-otimizacao-seo-dominio-proprio.md) (migração de domínio próprio, calibração de metadados, FAQ estruturado + visível e interlinking em build-time).  
> **Arquivos:** `public/CNAME`, `public/robots.txt`, `public/sitemap.xml`, `public/site.webmanifest`, `public/og-image.png`, `public/og-image.svg`, `src/data/seoContent.ts`, `vite.config.ts` e as 13 páginas HTML do projeto.

---

## 1. 🎯 Objetivo da Funcionalidade
Garantir rastreamento, indexação e posicionamento orgânico de excelência nos mecanismos de busca (Google, Bing e outros), permitindo que qualquer usuário encontre o **CaniveteFinanceiro** e suas calculadoras gratuitas ao pesquisar por juros compostos, reserva de emergência, imposto de renda retido na fonte, dividendos de fundos imobiliários e financiamentos com prestações fixas (Tabela Price).

---

## 2. 🗺️ Arquitetura de URLs Canônicas e Rotas

Todas as páginas possuem URLs canônicas absolutas com protocolo HTTPS e barra final (*trailing slash*):

| Página / Ferramenta | Rota Canônica |
| :--- | :--- |
| **Portal Inicial** | `https://canivetefinanceiro.com.br/` |
| **Calculadora de Juros Compostos** | `https://canivetefinanceiro.com.br/juros-compostos/` |
| **Calculadora de Reserva de Emergência** | `https://canivetefinanceiro.com.br/reserva-emergencia/` |
| **Calculadora de Imposto de Renda (IRRF)** | `https://canivetefinanceiro.com.br/imposto-de-renda/` |
| **Simulador de Fundos Imobiliários (FIIs)** | `https://canivetefinanceiro.com.br/fundos-imobiliarios/` |
| **Simulador de Financiamento (Tabela Price)** | `https://canivetefinanceiro.com.br/financiamento/` |
| **Calculadora de Margem de Lucro e Markup** | `https://canivetefinanceiro.com.br/margem-de-lucro/` |
| **Calculadora da Regra 50/30/20** | `https://canivetefinanceiro.com.br/regra-50-30-20/` |
| **Calculadora de Independência Financeira (FIRE)** | `https://canivetefinanceiro.com.br/independencia-financeira/` |
| **Comparador Salarial CLT vs. PJ** | `https://canivetefinanceiro.com.br/clt-vs-pj/` |
| **Comparador de Renda Fixa (CDB vs. LCI/LCA)** | `https://canivetefinanceiro.com.br/renda-fixa/` |
| **Política de Privacidade** | `https://canivetefinanceiro.com.br/privacidade/` |
| **Termos de Uso** | `https://canivetefinanceiro.com.br/termos/` |

---

## 3. 🤖 Arquivos Essenciais de Rastreamento

### 3.1 `robots.txt` (`public/robots.txt` -> `dist/robots.txt`)
- Permite rastreamento irrestrito de todas as páginas públicas para todos os robôs (`User-agent: *`, `Allow: /`).
- Não bloqueia CSS, JavaScript ou imagens (necessários para a renderização do Googlebot).
- Aponta diretamente para o sitemap oficial.

### 3.2 `sitemap.xml` (`public/sitemap.xml` -> `dist/sitemap.xml`)
- Formato padrão XML com namespace `http://www.sitemaps.org/schemas/sitemap/0.9`.
- Contempla todas as 13 páginas públicas sem duplicações, com `changefreq` e prioridades ponderadas (`1.0` no portal, `0.9` nas calculadoras, `0.3` nas páginas institucionais).

### 3.3 `site.webmanifest` (`public/site.webmanifest` -> `dist/site.webmanifest`)
- Configuração PWA com tema `#183f35`, ícones vetoriais SVG e PNG/ICO de alta resolução, modo standalone e idioma `pt-BR`.

---

## 4. 🏷️ Metadados On-Page por Página

Cada página possui:
1. **Título (`<title>`) Único:** estruturado como `Nome da Ferramenta | CaniveteFinanceiro`, priorizando termos de busca populares em português.
2. **Meta Description:** resumo conciso, focado no benefício do usuário, sem repetições artificiais (*keyword stuffing*).
3. **Open Graph Tags (`og:*`):** `og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image`, `og:locale`.
4. **Twitter Cards (`twitter:*`):** `twitter:card="summary_large_image"` apontando para a imagem oficial de 1200x630.
5. **Banner Social Oficial (`og-image.png`):** 1200 x 630 px com a identidade visual da aplicação (gradiente verde floresta, tipografia destacada e badges das 5 ferramentas).

---

## 5. 🧱 Dados Estruturados Schema.org (JSON-LD)

Implementados no `<head>` de cada arquivo:

### No Portal Inicial (`index.html`):
- `WebSite`: identificação do site, nome e idioma.
- `Organization`: entidade responsável pelo projeto, logo e link.

### Em cada Calculadora / Ferramenta:
- `WebApplication`:
  - `applicationCategory: "FinanceApplication"`
  - `operatingSystem: "All"`
  - `browserRequirements: "Requires JavaScript"`
  - `offers: { @type: "Offer", price: "0", priceCurrency: "BRL" }`
- `BreadcrumbList`:
  - Nível 1: Início (`https://canivetefinanceiro.com.br/`)
  - Nível 2: Nome da ferramenta específica.

---

## 6. 🛠️ Passo a Passo para Ativação no Google Search Console e Bing

### 6.1 Google Search Console
1. Acesse: **[Google Search Console](https://search.google.com/search-console)**.
2. Em **Selecionar tipo de propriedade**, escolha **Domínio** e insira `canivetefinanceiro.com.br`.
3. **Verificação de Propriedade:**
   - Configurada via registro **DNS TXT** na raiz do domínio (dispensando arquivo HTML ou meta tag de verificação).
4. Após publicar (`npm run deploy`), acesse **Sitemaps** no menu lateral, digite `sitemap.xml` e clique em **Enviar**.
5. Em **Inspeção de URL**, teste a URL inicial e as principais calculadoras para acompanhar a indexação.

### 6.2 Bing Webmaster Tools
1. Acesse: **[Bing Webmaster Tools](https://www.bing.com/webmasters)**.
2. É possível sincronizar automaticamente todas as configurações diretamente com sua conta do Google Search Console com apenas 1 clique.
3. Ou insira a URL do sitemap: `https://canivetefinanceiro.com.br/sitemap.xml`.
