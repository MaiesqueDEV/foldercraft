# FolderCraft – Custom Sidebar

**Personalize suas pastas e transforme a aparência do explorador de arquivos do Obsidian.**

O **FolderCraft** é um plugin independente para Obsidian que traz uma biblioteca original de ícones SVG inspirados na linguagem visual moderna do Explorador de Arquivos do Windows 11, com pastas coloridas, categorias temáticas, estados aberto/fechado e regras automáticas inteligentes — funcionando de forma limpa com temas claros, escuros e temas de terceiros.

---

## Principais Funcionalidades

- **Biblioteca própria com 105 ícones SVG originais**:
  - 4 estilos de pasta com versões **fechada e aberta** (*Windows 11 Moderno*, *Tridimensional Suave*, *Minimalista* e *Monocromático*).
  - 9 variações de pastas coloridas prontas (amarela, azul, azul-clara, verde, vermelha, roxa, laranja, rosa e cinza), todas com versões fechada e aberta.
  - 18 ícones de **Segurança & Redes** (Segurança Wi-Fi, Auditoria Wi-Fi / Aircrack-ng, Captura de Pacotes, Pentest, Criptografia, Handshake, Firewall, Nmap, Vulnerabilidade/Exploit, Análise de Malware, Root Shell/Kali, VPN, Roteador/AP, Rádio/SDR, Forense Digital, CTF, OSINT e Wordlists).
  - 12 ícones de **Dev & Infra** (Terminal/CLI, Linux, Git, Python, Java, APIs, Docker/Containers, Servidores, Máquinas Virtuais, Cloud/DevOps, Scripts e Hardware/IoT).
  - 33 ícones de categorias temáticas (Trabalho, Projetos, Estudos, Escola, Faculdade, Documentos, Imagens, Fotografias, Vídeos, Música, Downloads, Arquivos Compactados, Programação, Desenvolvimento Web, WordPress, Flutter, Banco de Dados, Finanças, Dinheiro, Saúde, Família, Pessoal, Viagens, Ideias, Anotações, Livros, Pesquisa, Clientes, Empresas, Backup, Configurações, Favoritos e Arquivo Morto).
  - 8 ícones genéricos personalizáveis e 4 ícones complementares de arquivos.
- **Personalização completa por pasta**:
  - Escolha ícone, cor hexadecimal (ou paleta rápida), estilo visual individual e visualize a prévia ao vivo (fechada e aberta) antes de aplicar.
  - Aplique a personalização recursivamente às subpastas ou restaure o padrão com um clique.
- **Menu de contexto integrado**:
  - Clique com o botão direito em qualquer pasta para personalizar, escolher ícone, escolher cor, aplicar às subpastas ou restaurar o padrão — preservando 100% do menu nativo do Obsidian.
- **Regras automáticas inteligentes**:
  - Identifica automaticamente pastas por nome (exato, contém, prefixo, sufixo ou expressão regular) com sistema de prioridades.
  - Personalizações manuais sempre têm prioridade sobre regras automáticas.
- **Acompanhamento automático do cofre**:
  - As personalizações acompanham a pasta automaticamente ao renomear ou mover, e são limpas automaticamente ao excluir.
  - Pastas alternam o ícone entre fechado e aberto ao expandir/recolher.
- **Importação segura de SVGs**:
  - Importe seus próprios ícones `.svg` diretamente na Central de Personalização com sanitização rigorosa contra scripts e conteúdo externo.
- **Desempenho incremental e arquitetura leve**:
  - Atualizações em lote via `requestAnimationFrame`, cache de templates SVG e `MutationObserver` dedicado sem observadores duplicados — projetado para cofres com milhares de pastas.
- **100% Local e Privado**:
  - Nenhuma telemetria, nenhuma chamada de rede externa e nenhum arquivo extra criado dentro do seu cofre.

---

## Demonstração da Biblioteca de Ícones

| Estilo / Categoria | Ícones Incluídos | Estados Aberto / Fechado |
|---|---|---|
| **Estilos de Pasta** | Windows 11 Moderno, 3D Suave, Minimalista, Monocromático | Sim |
| **Pastas Coloridas** | Amarela, Azul, Azul-Clara, Verde, Vermelha, Roxa, Laranja, Rosa, Cinza | Sim |
| **Produtividade & Trabalho** | Trabalho, Projetos, Clientes, Empresas, Finanças, Dinheiro, Backup | Cor adaptável |
| **Segurança & Redes** | Wi-Fi, Aircrack-ng, Pacotes/Wireshark, Pentest, Criptografia, Handshake, Firewall, Nmap, Exploit, Malware, Root Shell/Kali, VPN, Roteador/AP, Rádio/SDR, Forense, CTF, OSINT, Wordlists | Cor adaptável |
| **Dev & Infra** | Terminal/CLI, Linux, Git, Python, Java, APIs, Containers/Docker, Servidores, VMs, Cloud/DevOps, Scripts, Hardware/IoT | Cor adaptável |
| **Tecnologia** | Programação, Desenvolvimento Web, WordPress, Flutter, Banco de Dados | Cor adaptável |
| **Estudos & Conhecimento** | Estudos, Escola, Faculdade, Livros, Pesquisa, Ideias, Anotações, Documentos | Cor adaptável |
| **Mídia & Pessoal** | Imagens, Fotografias, Vídeos, Música, Downloads, Compactados, Saúde, Família, Pessoal, Viagens, Favoritos, Arquivo Morto | Cor adaptável |

> Veja o catálogo completo com todos os IDs e arquivos em [docs/BIBLIOTECA-DE-ICONES.md](docs/BIBLIOTECA-DE-ICONES.md).

---

## Instalação Manual

1. Baixe (ou compile) os três arquivos essenciais da versão:
   - `main.js`
   - `manifest.json`
   - `styles.css`
2. No seu cofre do Obsidian, crie a pasta:
   ```text
   <SeuCofre>/.obsidian/plugins/foldercraft/
   ```
3. Copie `main.js`, `manifest.json` e `styles.css` para dentro dessa pasta.
4. No Obsidian, abra **Configurações → Plugins da comunidade**.
5. Recarregue a lista de plugins instalados e ative **FolderCraft – Custom Sidebar**.

Instruções detalhadas e resolução de problemas estão disponíveis em [docs/INSTALACAO.md](docs/INSTALACAO.md).

---

## Configuração Rápida

Após ativar o plugin:

1. **Clique com o botão direito** em qualquer pasta do Explorador de Arquivos e selecione **FolderCraft: Personalizar pasta...**.
2. Acesse **Configurações → FolderCraft – Custom Sidebar** para abrir a **Central de Personalização**, dividida em 5 abas:
   - **Aparência**: ativação, estilo visual padrão, tamanho, espaçamento, animações e estado aberto/fechado.
   - **Cores**: cor padrão, paleta inspirada no Windows 11, cores personalizadas e cores automáticas.
   - **Biblioteca de Ícones**: busca, categorias, prévia ampliada, aplicação direta e importação de SVG.
   - **Regras Automáticas**: criação, edição, prioridade e teste ao vivo de regras por nome.
   - **Avançado**: gerenciamento de pastas personalizadas, exportar/importar JSON, redefinir e **Diagnóstico de Compatibilidade**.

Consulte o guia completo em [docs/CONFIGURACAO.md](docs/CONFIGURACAO.md).

---

## Compatibilidade e Limitações Conhecidas

- **Versão mínima declarada no manifesto**: Obsidian `1.4.0` (`minAppVersion: "1.4.0"`).
- **Sistemas operacionais alvo**: Windows, macOS, Linux, Obsidian Desktop e Obsidian Mobile (`isDesktopOnly: false`), respeitando as variáveis de layout de cada plataforma.
- **Sincronização**: Todas as configurações são persistidas exclusivamente via API oficial `loadData()` / `saveData()` em `.obsidian/plugins/foldercraft/data.json`, sendo compatíveis com **Obsidian Sync**, **Obsidian LiveSync** e sincronização baseada em arquivos.
- **Limitação da API interna do Obsidian**: A API pública do Obsidian não oferece um hook nativo para substituição de ícones por pasta na árvore do Explorador de Arquivos. Por isso, o FolderCraft injeta um elemento `<span class="fc-folder-icon">` isolado dentro de `.nav-folder-title` utilizando um `MutationObserver` escopado exclusivamente à visualização `file-explorer`. Caso um tema ou outro plugin altere profundamente a estrutura DOM do `.nav-folder-title`, utilize a aba **Avançado → Diagnóstico de Compatibilidade** para inspecionar o ambiente.

---

## Privacidade e Segurança

- **Zero coleta de dados**: o FolderCraft não contém telemetria, analytics nem realiza conexões de rede.
- **Zero modificação de notas**: o plugin nunca altera nomes, caminhos ou conteúdos de arquivos e pastas do seu cofre.
- **Sanitização de SVG**: todos os ícones importados pelo usuário passam por sanitização estrita baseada em lista branca (`DOMParser` + remoção de `<script>`, `<foreignObject>`, atributos `on*`, `javascript:`, `style` inline e links externos).

---

## Compilação e Desenvolvimento

Requisitos: Node.js 18+ e npm.

```bash
# Instalar dependências
npm install

# Verificar tipos TypeScript e compilar bundle de produção (main.js + styles.css)
npm run build

# Executar testes automatizados
npm test

# Modo de desenvolvimento (watch)
npm run dev
```

Veja detalhes da arquitetura e guia de contribuição em [docs/DESENVOLVIMENTO.md](docs/DESENVOLVIMENTO.md).

---

## Perguntas Frequentes (FAQ)

**1. O FolderCraft modifica meus arquivos ou cria arquivos ocultos nas pastas?**  
Não. Todas as personalizações ficam salvas apenas nas configurações internas do plugin (`data.json` dentro de `.obsidian/plugins/foldercraft/`).

**2. O que acontece se eu renomear ou mover uma pasta personalizada?**  
O plugin escuta o evento oficial `vault.on("rename")` do Obsidian e migra automaticamente a personalização da pasta e de todas as suas subpastas para o novo caminho.

**3. Posso usar junto com meu tema favorito (Minimal, Things, Catppuccin, etc.)?**  
Sim. O FolderCraft não força cores de fundo nem sobrescreve fontes da barra lateral, respeitando as variáveis CSS nativas do Obsidian.

**4. Como faço backup das minhas personalizações?**  
Abra **Configurações → FolderCraft → Avançado** e clique em **Baixar JSON** ou **Copiar JSON**.

---

## Como Contribuir

Contribuições são muito bem-vindas!

1. Faça um fork deste repositório.
2. Crie uma branch descritiva (`git checkout -b feat/novo-icone`).
3. Adicione testes para novas funcionalidades e execute `npm run build` e `npm test`.
4. Abra um Pull Request explicando sua melhoria.

---

## Licença

Distribuído sob a licença **MIT**. Consulte o arquivo [LICENSE](LICENSE) para mais detalhes.
