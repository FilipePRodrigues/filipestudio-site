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
- 📊 [Google Analytics e métricas comerciais](docs/analytics.md)

---

## Identidade visual

A [documentação da Home](docs/home-atual.md) descreve as seções e a validação visual. O tema escuro é o padrão. A escolha do visitante fica no localStorage.

A paleta da marca usa roxo, azul e ciano. As cores base estão no tema Tailwind de `src/index.css`. As variáveis de tema e o acabamento da interface ficam em `src/studio.css`. O HTML carrega as duas folhas externas nessa ordem para respeitar a política de estilos.

## 🛠 Stack

| Camada | Tecnologia |
| --- | --- |
| Interface | React 19 · TypeScript 6 |
| Estilo | Tailwind CSS 4 · Inter · Montserrat · Press Start 2P |
| Build | Vite |
| Deploy | GitHub Pages · GitHub Actions |

---

## 🚀 Rodando localmente

```bash
# 1. Clone
git clone https://github.com/FilipePRodrigues/filipestudio-site.git
cd filipestudio-site

# 2. Dependências
npm ci

# 3. Dev server
npm run dev

# 4. Build de produção
npm run build
```

---

## 🧪 Testes

A suíte Playwright ainda contém expectativas da antiga interface. Consulte [Home atual](docs/home-atual.md) para a verificação complementar.

```bash
# Testes unitários (node --test) — rodam também no CI (deploy-pages.yml)
# · scripts/issue-to-post.test.mjs  — regressões do blog por Issue
# · scripts/check-jsonld.test.mjs   — sincronia FAQS (content.ts) × FAQPage (index.html) + priceRange
npm test

# Validação completa com Chrome instalado e Chromium do Playwright disponível
# A primeira execução pode precisar de rede para baixar o Lighthouse 13.6.0
npm run validate

# Contrato e2e da home (tests/home-contract.e2e.spec.ts)
# Instale o Chromium compatível na primeira execução ou após atualizar Playwright
npx playwright install chromium
# Inicia Vite em 127.0.0.1:5173 se necessário
npx playwright test
# Alternativa para o servidor local já aberto
PLAYWRIGHT_BASE_URL=http://localhost:5175/filipestudio-site/ npx playwright test

# Qualidade
npm run lint
npm run build
```

> **Playwright é gate manual fora do CI.** O workflow `deploy-pages.yml` roda
> `npm run lint` + `npm test` (`node --test`); a suíte Playwright não roda no
> CI — execute `npx playwright test` local (com a porta 5173 livre) como gate
> antes de cada lote e cite o resultado no resumo.

O comando `npm run validate` roda lint, testes unitários e build isolado. Com o build pronto, abre uma prévia local a partir da porta 4174, executa Playwright e Lighthouse mobile e desktop e encerra essa prévia. Cada execução grava um resumo e os relatórios disponíveis em `output/validate/<data-hora>/`. Falhas de execução retornam código diferente de zero. As notas do Lighthouse são informativas. A comparação por pixels continua opcional.

Se necessário, defina `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` com o caminho de um Chromium compatível.
Use apenas um servidor local de confiança e mantenha a barra final na URL.
A suíte captura cinco seções a 390 e 1440 px nos dois temas, com movimento reduzido.
Confira os anexos com `npx playwright show-report`. Capturas isoladas não comprovam paridade visual.

Para comparar pixels, use a mesma versão de Chromium, sistema operacional e fontes.
Gere as referências em uma versão visualmente aprovada com
`COMPARE_VISUAL=1 npx playwright test --update-snapshots=missing`, revise as imagens e preserve as referências.
Na versão em análise, rode `COMPARE_VISUAL=1 npx playwright test --update-snapshots=none`.
Investigue diferenças antes de renovar qualquer referência.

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
│   ├── index.css          # Tailwind e estilos base
│   └── studio.css         # temas, cenas e abertura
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
## SEO e publicação

O build gera páginas estáticas, mapa do site e página 404. Execute `node scripts/check-pages.mjs` depois do build. Consulte [rotas, domínio e pautas](docs/seo.md).
