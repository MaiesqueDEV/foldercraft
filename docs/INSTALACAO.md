# Guia de Instalação – FolderCraft

Este guia explica como instalar e ativar o **FolderCraft – Custom Sidebar** no seu cofre do Obsidian.

## Arquivos Necessários

Para funcionar no Obsidian, o plugin precisa apenas dos três arquivos principais:

- `main.js` — código compilado do plugin (já inclui todos os ícones SVG originais embutidos)
- `manifest.json` — metadados e versão do plugin
- `styles.css` — estilos visuais compatíveis com temas claros e escuros

## Instalação Manual (Passo a Passo)

1. Localize a pasta raiz do seu cofre do Obsidian no sistema de arquivos.
2. Abra a pasta oculta `.obsidian` dentro do cofre (no Windows, ative *Itens ocultos* no Explorador; no macOS, pressione `Cmd + Shift + .`).
3. Entre em `.obsidian/plugins/` (crie a pasta `plugins` caso ainda não exista).
4. Crie uma nova pasta chamada exatamente:
   ```text
   foldercraft
   ```
5. Copie os arquivos `main.js`, `manifest.json` e `styles.css` para dentro de `.obsidian/plugins/foldercraft/`.
6. Abra o Obsidian e vá em **Configurações → Plugins da comunidade**.
7. Se o *Modo restrito* estiver ativo, desative-o para permitir plugins da comunidade.
8. Clique no botão de recarregar plugins (ícone de seta circular) e ative **FolderCraft – Custom Sidebar**.

## Compilando a partir do Código-Fonte

Se você clonou o repositório do GitHub:

```bash
npm install
npm run build
```

Os arquivos `main.js` e `styles.css` serão gerados automaticamente na raiz do projeto, prontos para serem copiados junto com `manifest.json` para `.obsidian/plugins/foldercraft/`.

## Sincronização entre Dispositivos

O FolderCraft armazena suas configurações exclusivamente no arquivo padrão `.obsidian/plugins/foldercraft/data.json`, utilizando a API oficial do Obsidian.

- **Obsidian Sync**: ative a opção de sincronizar *Plugins da comunidade* e *Configurações de plugins*.
- **Obsidian LiveSync / Git / Syncthing / iCloud**: certifique-se de que a pasta `.obsidian/plugins/foldercraft/` esteja incluída na sincronização.
