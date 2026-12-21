<div align="center">

<img src="docs/readme-banner.png" alt="FilipeStudio — sites, landing pages e soluções digitais" width="100%" />

<br />

**Sites, landing pages e soluções digitais**  
Design moderno, performance e conversão — do primeiro clique ao fechamento.

[![Live](https://img.shields.io/badge/Live-demo-04E4FC?style=for-the-badge&logo=googlechrome&logoColor=03071A)](https://filipeprodrigues.github.io/filipestudio-site/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=03071A)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=fff)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-7C34FC?style=for-the-badge&logo=vite&logoColor=fff)](https://vite.dev/)
[![Tailwind](https://img.shields.io/badge/TailwindCSS-4-04E4FC?style=for-the-badge&logo=tailwindcss&logoColor=03071A)](https://tailwindcss.com/)

</div>

---

## ✨ Destaques

- 🎨 Identidade visual **neon sobre noite** (Roxo Código · Azul Deploy · Ciano Neon)
- 📱 100% responsivo, mobile-first
- ⚡ Build enxuto com **Vite + React + TypeScript**
- 🧭 Seções: hero, serviços, benefícios, processo, portfólio, planos, FAQ e contato
- 💬 Captação de leads via **WhatsApp** e **e-mail** com mensagem pré-preenchida
- 📝 **Blog** com publicação automatizada por GitHub Issues
- 🌙 Tema claro/escuro
- 🚀 Deploy automático no **GitHub Pages**
- 📊 **Google Analytics** + **Search Console** integrados

---

## 🎨 Paleta (brand board · tokens em `src/index.css`)

| Cor | Hex | Token | Uso |
| --- | --- | --- | --- |
| Roxo Código | `#7C3AED` | `--accent` | Destaque primário: links, barras, foco |
| Azul Deploy | `#3B82F6` | `--accent-2` | Destaque secundário: hover, tags, ícones |
| Ciano Neon | `#22D3EE` (dark) · `#0891B2` (light) | `--accent-neon` | Destaque de ação: CTA, dot ativo, foco |
| Ciano texto AA | `#22D3EE` (dark) · `#0F6D87` (light) | `--accent-neon-text` | Texto pequeno ciano (≥4.5:1 nos dois temas) |
| Roxo Claro | `#A78BFA` | `--roxo-claro` | Gradientes, hover de link |
| Noite | `#0B0B1F` | `--bg` dark · `--fg` light | Fundo dark / texto light |
| Névoa | `#EEF0FF` | `--fg` dark · `--bg` light | Texto dark / fundo light |
| Índigo Profundo | `#1B1550` (dark) · `#E4E7FA` (light) | `--surface-deep` | Superfície elevada (Sobre, Processo) |

<div align="center">
  <img src="public/favicon.svg" width="64" alt="FilipeStudio icon" />
</div>

---

## 🛠 Stack

| Camada | Tecnologia |
| --- | --- |
| Interface | React 19 · TypeScript 6 |
| Estilo | Tailwind CSS 4 · Space Grotesk · JetBrains Mono |
| Build | Vite |
| Deploy | GitHub Pages · GitHub Actions |

---

## 🚀 Rodando localmente

```bash
# 1. Clone
git clone https://github.com/FilipePRodrigues/filipestudio-site.git
cd filipestudio-site

# 2. Dependências
npm install

# 3. Dev server
npm run dev

# 4. Build de produção
npm run build
```

---

## 🧪 Testes

```bash
# Testes unitários (node --test) — rodam também no CI (deploy-pages.yml)
# · scripts/issue-to-post.test.mjs  — regressões do blog por Issue
# · scripts/check-jsonld.test.mjs   — sincronia FAQS (content.ts) × FAQPage (index.html) + priceRange
npm test

# Contrato e2e da home (tests/home-contract.e2e.spec.ts)
# Sobe o dev server (vite em 127.0.0.1:5173) e valida DOM, motion, interação e CLS
npx playwright test

# Qualidade
npm run lint
npm run build
```

> **Playwright é gate manual fora do CI.** O workflow `deploy-pages.yml` roda
> `npm run lint` + `npm test` (`node --test`); a suíte Playwright não roda no
> CI — execute `npx playwright test` local (com a porta 5173 livre) como gate
> antes de cada lote e cite o resultado no resumo.

---

## 📦 Deploy

Cada `git push` na branch `main` dispara o workflow em  
[`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)  
e publica automaticamente em:

🔗 **[filipeprodrigues.github.io/filipestudio-site](https://filipeprodrigues.github.io/filipestudio-site/)**

---

## 📝 Blog por Issue

Para publicar um post, basta abrir uma Issue com label `blog`:
👉 [Criar post](https://github.com/FilipePRodrigues/filipestudio-site/issues/new?template=blog.yml)

---

## 📁 Estrutura

```
├── docs/                  # banners e assets do README
├── public/                # logos, favicons, manifest, og-image
├── scripts/               # issue-to-post.mjs (automação do blog)
├── src/
│   ├── components/        # Hero, Services, Pricing, Contact, Blog...
│   ├── content/blog/      # posts em Markdown
│   ├── data/              # conteúdo do site (copy e planos)
│   ├── hooks/             # theme, scroll reveal
│   ├── lib/               # blog, markdown, seo, asset helpers
│   └── index.css          # design tokens da marca
└── .github/workflows      # deploy Pages + blog from issue
```

---

## 📬 Contato

<div align="center">

[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=fff)](https://wa.me/5531997998171)
[![E-mail](https://img.shields.io/badge/E--mail-7C34FC?style=for-the-badge&maildotru&logoColor=fff)](mailto:fprodrigues2908@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-FilipePRodrigues-03071A?style=for-the-badge&logo=github&logoColor=fff)](https://github.com/FilipePRodrigues)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=fff)](https://www.linkedin.com/in/filipe-pinheiro-rodrigues-a7281134a/)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=fff)](https://www.instagram.com/lipe___dev/)

**Filipe Pinheiro Rodrigues** · FilipeStudio  
Belo Horizonte · MG

</div>

---

<div align="center">
  <sub>Feito com ☕, React e um pouco de neon · © FilipeStudio</sub>
</div>