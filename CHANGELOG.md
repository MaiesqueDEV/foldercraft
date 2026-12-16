# Changelog

Todas as mudanças notáveis do **FolderCraft – Custom Sidebar** serão documentadas neste arquivo.

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o versionamento segue [Semantic Versioning](https://semver.org/lang/pt-BR/).

## [1.1.0] - 2026-12-16

### Adicionado
- **Nova categoria "Segurança & Redes" (18 ícones SVG originais)**: Segurança Wi-Fi, Auditoria Wi-Fi / Aircrack-ng, Captura de Pacotes (Wireshark/pcap), Pentest / Alvo, Criptografia & Senhas, Handshake & Chaves, Firewall & Defesa, Varredura / Nmap, Vulnerabilidade / Exploit, Análise de Malware, Root Shell / Kali, VPN & Túnel Seguro, Roteador / Access Point, Rádio / SDR / Monitor Mode, Forense Digital, CTF & Laboratórios, OSINT & Reconhecimento e Wordlists & Dicionários.
- **Nova categoria "Dev & Infra" (12 ícones SVG originais)**: Terminal & CLI, Linux & Sistemas, Git & Repositórios, Python, Java & JVM, APIs & Integrações, Containers & Docker, Servidores & Homelab, Máquinas Virtuais, Cloud & DevOps, Scripts & Automação e Hardware & IoT.
- **8 novas regras automáticas padrão** para pastas de Segurança Wi-Fi/Aircrack, Pentest/CTF, Segurança da Informação, Redes/Nmap/Wireshark, Linux/Kali, Wordlists, Scripts e Laboratórios/VMs.
- Total da biblioteca expandido para **105 arquivos SVG originais**.

## [1.0.0] - 2026-12-16

### Adicionado
- Biblioteca original com 75 arquivos SVG vetoriais limpos (`viewBox="0 0 24 24"`):
  - 4 estilos de pasta (*Windows 11 Moderno*, *Tridimensional Suave*, *Minimalista* e *Monocromático*) com estados fechado e aberto.
  - 9 variações de pastas coloridas (amarela, azul, azul-clara, verde, vermelha, roxa, laranja, rosa e cinza) com estados fechado e aberto.
  - 33 ícones de categorias temáticas, 8 ícones genéricos, 4 ícones de arquivos e 4 ícones de UI.
- Sistema completo de personalização por pasta com prévia em tempo real (fechada/aberta), cores personalizadas, aplicação recursiva em subpastas e restauração padrão.
- Integração não-invasiva ao menu de contexto nativo (`file-menu`) para pastas.
- Motor de regras automáticas por nome (`exact`, `contains`, `startsWith`, `endsWith`, `regex`) com prioridades configuráveis e testador ao vivo.
- Sincronização automática de personalizações em eventos do cofre (`create`, `rename`, `delete`).
- Observador incremental do Explorador de Arquivos (`FolderExplorerObserver`) com `MutationObserver` escopado, atualização em lote via `requestAnimationFrame` e cache de templates SVG.
- Central de Personalização em português brasileiro com abas de Aparência, Cores, Biblioteca de Ícones, Regras Automáticas e Avançado.
- Importação segura de ícones SVG personalizados com sanitizador rigoroso contra scripts e conteúdo externo.
- Exportação e importação de configurações em JSON e ferramenta de Diagnóstico de Compatibilidade.
- Suíte de testes automatizados (Vitest + JSDOM) cobrindo sanitização, regras, persistência, renomeação/movimentação/exclusão, observação DOM e desempenho com milhares de pastas.
