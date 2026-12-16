# Guia de Configuração – FolderCraft

Toda a configuração do FolderCraft é feita diretamente na interface nativa do Obsidian em **Configurações → FolderCraft – Custom Sidebar**, totalmente em português brasileiro.

## 1. Personalizando uma Pasta Individual

1. No Explorador de Arquivos, clique com o **botão direito** sobre qualquer pasta.
2. Escolha uma das opções adicionadas pelo FolderCraft:
   - **Personalizar pasta...**: abre o modal completo com prévia ao vivo (fechada e aberta).
   - **Escolher ícone...**: abre o modal focado na busca de ícones.
   - **Escolher cor...**: abre o modal focado na escolha de cores.
   - **Aplicar aos itens internos**: replica a personalização da pasta atual para todas as suas subpastas.
   - **Restaurar padrão**: remove a personalização manual da pasta.

Você também pode usar a Paleta de Comandos (`Ctrl/Cmd + P`) e executar **FolderCraft: Personalizar pasta da nota atual**.

## 2. Central de Personalização

### Aba Aparência
- **Ativar FolderCraft**: liga ou desliga rapidamente o plugin sem perder suas configurações.
- **Ativar ícones personalizados por pasta**: alterna entre exibir personalizações individuais/regras ou manter todas as pastas uniformes com o estilo padrão.
- **Diferenciar pastas abertas e fechadas**: troca automaticamente o ícone ao expandir ou recolher pastas.
- **Animações discretas**: ativa transições leves ao passar o mouse (respeita `prefers-reduced-motion`).
- **Estilo visual padrão**: escolha entre *Windows 11 Moderno*, *Tridimensional Suave*, *Minimalista* e *Monocromático*.
- **Tamanho e espaçamento**: controles deslizantes em pixels para alinhar perfeitamente com a fonte do seu tema.

### Aba Cores
- Defina a **cor padrão das pastas** usando o seletor visual ou clicando em uma cor da paleta inspirada no Windows 11.
- Controle se ícones temáticos e regras devem usar **cores automáticas**.
- Salve suas próprias cores favoritas na seção **Suas cores personalizadas** para reutilizar no modal de pastas.

### Aba Biblioteca de Ícones
- Visualize todos os ícones agrupados por categoria ou filtre por texto (aceita busca sem acentos).
- Clique em qualquer ícone para ver a prévia ampliada (incluindo estado aberto quando disponível) e aplicá-lo diretamente a qualquer pasta do cofre.
- Clique em **Importar SVG personalizado** para adicionar seus próprios ícones vetoriais (sanitizados automaticamente).

### Aba Regras Automáticas
- Ative ou desative a identificação automática de pastas por nome.
- Crie novas regras escolhendo tipo de correspondência:
  - *Nome exato*
  - *Contém o texto*
  - *Começa com*
  - *Termina com*
  - *Expressão regular (Regex)*
- Use o campo **Testar com nome de pasta** dentro do editor para validar seu padrão antes de salvar.
- Ajuste a **prioridade** com os botões `↑` e `↓` (regras com número maior têm prioridade).
- **Regra de precedência**: Personalização manual > Regra automática de maior prioridade > Ícone padrão global.

### Aba Avançado
- Visualize e gerencie todas as pastas personalizadas manualmente.
- **Exportar configurações**: baixe ou copie um JSON de backup.
- **Importar configurações**: restaure um JSON previamente exportado.
- **Redefinir todas as configurações**: volta o plugin para o estado original.
- **Diagnóstico de compatibilidade**: verifica versão da API, folhas do Explorador de Arquivos, observadores ativos, contagem de pastas no DOM e tema atual.
