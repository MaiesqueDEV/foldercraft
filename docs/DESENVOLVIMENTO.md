# Guia de Desenvolvimento – FolderCraft

## Arquitetura do Projeto

```text
├── src/
│   ├── main.ts                 # Ciclo de vida do plugin, comandos, eventos vault/workspace e diagnóstico
│   ├── types.ts                # Interfaces e tipos TypeScript
│   ├── settings.ts             # Padrões, paleta de cores e regras iniciais
│   ├── storage.ts              # Persistência (loadData/saveData), validação, migração e JSON export/import
│   ├── icon-library.ts         # Registro dos SVGs embutidos, busca, categorias e ícones importados
│   ├── folder-icons.ts         # Renderização segura via DOMParser com cache de templates SVG
│   ├── folder-rules.ts         # Motor de regras automáticas com cache seguro de regex
│   ├── folder-manager.ts       # Resolução de aparência (manual > regra > padrão) e subpastas
│   ├── folder-observer.ts      # MutationObserver escopado e atualização incremental em lote (RAF)
│   ├── context-menu.ts         # Extensão do menu de contexto nativo (`file-menu`)
│   ├── settings-tab.ts         # Central de Personalização em PT-BR
│   ├── modals/                 # Modais interativos (personalização, regras, importação SVG)
│   └── utils/                  # Sanitizador SVG, utilitários de cor e normalização de caminhos
├── assets/icons/               # 75 arquivos SVG originais individuais
├── styles/styles.css           # Fonte CSS (sincronizado para ./styles.css no build)
├── tests/                      # Suíte automatizada Vitest + JSDOM
└── docs/                       # Documentação em português
```

## Decisões Técnicas e Segurança

1. **Zero `innerHTML` para SVGs**: todos os SVGs são convertidos em nós DOM reais via `DOMParser` (`image/svg+xml`) e `document.importNode`, eliminando riscos de injeção de HTML arbitrário.
2. **Sanitização por lista branca (`src/utils/svg-sanitizer.ts`)**: apenas elementos vetoriais seguros (`svg`, `path`, `circle`, `rect`, `ellipse`, etc.) e atributos vetoriais conhecidos são aceitos em SVGs importados.
3. **Observação DOM eficiente (`src/folder-observer.ts`)**:
   - Um único `MutationObserver` por leaf ativa de `file-explorer`.
   - Ignora mutações originadas pelos próprios elementos `.fc-folder-icon`.
   - Enfileira apenas nós `.nav-folder-title` afetados e aplica atualizações em lote com `requestAnimationFrame`.
   - Compara assinatura visual (`data-fc-signature`) antes de tocar no DOM, evitando redesenhos redundantes.
4. **Empacotamento limpo (`esbuild.config.mjs`)**:
   - Todos os arquivos `.svg` em `assets/icons/` são importados como texto em tempo de build e embutidos no `main.js`.
   - `styles/styles.css` é sincronizado automaticamente para `styles.css` na raiz.

## Comandos Úteis

```bash
npm run typecheck    # Verificação estrita TypeScript (tsc --noEmit)
npm run build        # Typecheck + compilação de produção (main.js + styles.css)
npm run dev          # Modo watch para desenvolvimento local
npm test             # Executa todos os testes unitários e de integração DOM
npm run verify-svgs  # Valida integridade e segurança de todos os arquivos SVG em assets/icons/
```
