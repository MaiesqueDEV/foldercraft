import { CustomSvgIcon, FolderVisualStyle, IconCategory, IconDefinition } from "./types";
import { sanitizeSvg } from "./utils/svg-sanitizer";

// Pastas base (estilos)
import folderWin11 from "../assets/icons/folders/folder-win11.svg";
import folderWin11Open from "../assets/icons/folders/folder-win11-open.svg";
import folderMinimal from "../assets/icons/folders/folder-minimal.svg";
import folderMinimalOpen from "../assets/icons/folders/folder-minimal-open.svg";
import folderSoft3d from "../assets/icons/folders/folder-soft3d.svg";
import folderSoft3dOpen from "../assets/icons/folders/folder-soft3d-open.svg";
import folderMono from "../assets/icons/folders/folder-mono.svg";
import folderMonoOpen from "../assets/icons/folders/folder-mono-open.svg";

// Pastas coloridas
import folderYellow from "../assets/icons/colors/folder-yellow.svg";
import folderYellowOpen from "../assets/icons/colors/folder-yellow-open.svg";
import folderBlue from "../assets/icons/colors/folder-blue.svg";
import folderBlueOpen from "../assets/icons/colors/folder-blue-open.svg";
import folderGreen from "../assets/icons/colors/folder-green.svg";
import folderGreenOpen from "../assets/icons/colors/folder-green-open.svg";
import folderRed from "../assets/icons/colors/folder-red.svg";
import folderRedOpen from "../assets/icons/colors/folder-red-open.svg";
import folderPurple from "../assets/icons/colors/folder-purple.svg";
import folderPurpleOpen from "../assets/icons/colors/folder-purple-open.svg";
import folderGray from "../assets/icons/colors/folder-gray.svg";
import folderGrayOpen from "../assets/icons/colors/folder-gray-open.svg";
import folderOrange from "../assets/icons/colors/folder-orange.svg";
import folderOrangeOpen from "../assets/icons/colors/folder-orange-open.svg";
import folderPink from "../assets/icons/colors/folder-pink.svg";
import folderPinkOpen from "../assets/icons/colors/folder-pink-open.svg";
import folderSky from "../assets/icons/colors/folder-sky.svg";
import folderSkyOpen from "../assets/icons/colors/folder-sky-open.svg";

// Categorias temáticas
import catWork from "../assets/icons/categories/work.svg";
import catProjects from "../assets/icons/categories/projects.svg";
import catStudies from "../assets/icons/categories/studies.svg";
import catSchool from "../assets/icons/categories/school.svg";
import catUniversity from "../assets/icons/categories/university.svg";
import catDocuments from "../assets/icons/categories/documents.svg";
import catImages from "../assets/icons/categories/images.svg";
import catPhotos from "../assets/icons/categories/photos.svg";
import catVideos from "../assets/icons/categories/videos.svg";
import catMusic from "../assets/icons/categories/music.svg";
import catDownloads from "../assets/icons/categories/downloads.svg";
import catArchives from "../assets/icons/categories/archives.svg";
import catProgramming from "../assets/icons/categories/programming.svg";
import catWebDev from "../assets/icons/categories/web-dev.svg";
import catWordPress from "../assets/icons/categories/wordpress.svg";
import catFlutter from "../assets/icons/categories/flutter.svg";
import catDatabase from "../assets/icons/categories/database.svg";
import catFinances from "../assets/icons/categories/finances.svg";
import catMoney from "../assets/icons/categories/money.svg";
import catHealth from "../assets/icons/categories/health.svg";
import catFamily from "../assets/icons/categories/family.svg";
import catPersonal from "../assets/icons/categories/personal.svg";
import catTravel from "../assets/icons/categories/travel.svg";
import catIdeas from "../assets/icons/categories/ideas.svg";
import catNotes from "../assets/icons/categories/notes.svg";
import catBooks from "../assets/icons/categories/books.svg";
import catResearch from "../assets/icons/categories/research.svg";
import catClients from "../assets/icons/categories/clients.svg";
import catCompanies from "../assets/icons/categories/companies.svg";
import catBackup from "../assets/icons/categories/backup.svg";
import catSettings from "../assets/icons/categories/settings.svg";
import catFavorites from "../assets/icons/categories/favorites.svg";
import catArchiveBox from "../assets/icons/categories/archive-box.svg";

// Segurança da Informação, Wi-Fi & Redes
import secWifi from "../assets/icons/security/wifi-security.svg";
import secWifiAudit from "../assets/icons/security/wifi-audit.svg";
import secPackets from "../assets/icons/security/packet-sniffing.svg";
import secPentest from "../assets/icons/security/pentest-target.svg";
import secCrypto from "../assets/icons/security/lock-crypto.svg";
import secHandshake from "../assets/icons/security/key-handshake.svg";
import secFirewall from "../assets/icons/security/firewall.svg";
import secNmap from "../assets/icons/security/network-scan.svg";
import secBug from "../assets/icons/security/vulnerability.svg";
import secMalware from "../assets/icons/security/malware-analysis.svg";
import secRootShell from "../assets/icons/security/terminal-root.svg";
import secVpn from "../assets/icons/security/vpn-tunnel.svg";
import secRouter from "../assets/icons/security/router-ap.svg";
import secRf from "../assets/icons/security/antenna-rf.svg";
import secForensics from "../assets/icons/security/forensics.svg";
import secCtf from "../assets/icons/security/ctf-flag.svg";
import secOsint from "../assets/icons/security/osint-eye.svg";
import secWordlist from "../assets/icons/security/wordlist.svg";

// Programação & Infraestrutura
import devTerminal from "../assets/icons/dev/terminal-cli.svg";
import devLinux from "../assets/icons/dev/linux.svg";
import devGit from "../assets/icons/dev/git-branch.svg";
import devPython from "../assets/icons/dev/python.svg";
import devJava from "../assets/icons/dev/java.svg";
import devApi from "../assets/icons/dev/api-rest.svg";
import devContainers from "../assets/icons/dev/docker-container.svg";
import devServer from "../assets/icons/dev/server-rack.svg";
import devVm from "../assets/icons/dev/virtual-machine.svg";
import devCloud from "../assets/icons/dev/cloud-infra.svg";
import devScripts from "../assets/icons/dev/regex-script.svg";
import devHardware from "../assets/icons/dev/hardware-iot.svg";

// Genéricos
import genTag from "../assets/icons/categories/generic-tag.svg";
import genBox from "../assets/icons/categories/generic-box.svg";
import genBolt from "../assets/icons/categories/generic-bolt.svg";
import genShield from "../assets/icons/categories/generic-shield.svg";
import genCalendar from "../assets/icons/categories/generic-calendar.svg";
import genInbox from "../assets/icons/categories/generic-inbox.svg";
import genRocket from "../assets/icons/categories/generic-rocket.svg";
import genCompass from "../assets/icons/categories/generic-compass.svg";

// Arquivos
import fileMarkdown from "../assets/icons/files/file-markdown.svg";
import fileCode from "../assets/icons/files/file-code.svg";
import fileMedia from "../assets/icons/files/file-media.svg";
import fileArchive from "../assets/icons/files/file-archive.svg";

// UI internos
import uiPalette from "../assets/icons/ui/ui-palette.svg";
import uiRules from "../assets/icons/ui/ui-rules.svg";
import uiReset from "../assets/icons/ui/ui-reset.svg";
import uiSparkles from "../assets/icons/ui/ui-sparkles.svg";

export const UI_ICONS = {
	palette: uiPalette,
	rules: uiRules,
	reset: uiReset,
	sparkles: uiSparkles,
};

export const ICON_CATEGORY_LABELS: Record<IconCategory, string> = {
	folders: "Estilos de Pasta",
	colors: "Pastas Coloridas",
	categories: "Categorias Temáticas",
	security: "Segurança & Redes",
	dev: "Dev & Infra",
	generic: "Genéricos",
	files: "Arquivos",
	custom: "Importados",
};

const BUILTIN_ICONS: IconDefinition[] = [
	// Estilos de pasta
	{
		id: "folder-win11",
		name: "Pasta Windows 11",
		category: "folders",
		tags: ["pasta", "win11", "padrao", "padrão", "moderna", "colorivel"],
		svg: folderWin11,
		openSvg: folderWin11Open,
		colorable: true,
		defaultColor: "#F7C844",
	},
	{
		id: "folder-soft3d",
		name: "Pasta 3D Suave",
		category: "folders",
		tags: ["pasta", "3d", "tridimensional", "suave", "profundidade"],
		svg: folderSoft3d,
		openSvg: folderSoft3dOpen,
		colorable: true,
		defaultColor: "#F7C844",
	},
	{
		id: "folder-minimal",
		name: "Pasta Minimalista",
		category: "folders",
		tags: ["pasta", "minimalista", "contorno", "limpa", "outline"],
		svg: folderMinimal,
		openSvg: folderMinimalOpen,
		colorable: true,
	},
	{
		id: "folder-mono",
		name: "Pasta Monocromática",
		category: "folders",
		tags: ["pasta", "monocromatica", "monocromática", "simples", "solida"],
		svg: folderMono,
		openSvg: folderMonoOpen,
		colorable: true,
	},

	// Pastas coloridas
	{
		id: "folder-yellow",
		name: "Pasta Amarela",
		category: "colors",
		tags: ["pasta", "amarela", "dourada", "padrao", "yellow"],
		svg: folderYellow,
		openSvg: folderYellowOpen,
		colorable: false,
		preserveOriginalColors: true,
		defaultColor: "#F7C844",
	},
	{
		id: "folder-blue",
		name: "Pasta Azul",
		category: "colors",
		tags: ["pasta", "azul", "blue", "cor"],
		svg: folderBlue,
		openSvg: folderBlueOpen,
		colorable: false,
		preserveOriginalColors: true,
		defaultColor: "#4C8BF5",
	},
	{
		id: "folder-sky",
		name: "Pasta Azul-Clara",
		category: "colors",
		tags: ["pasta", "azul", "azul-clara", "celeste", "sky", "ciano"],
		svg: folderSky,
		openSvg: folderSkyOpen,
		colorable: false,
		preserveOriginalColors: true,
		defaultColor: "#38BDF8",
	},
	{
		id: "folder-green",
		name: "Pasta Verde",
		category: "colors",
		tags: ["pasta", "verde", "green", "esmeralda"],
		svg: folderGreen,
		openSvg: folderGreenOpen,
		colorable: false,
		preserveOriginalColors: true,
		defaultColor: "#34C76A",
	},
	{
		id: "folder-red",
		name: "Pasta Vermelha",
		category: "colors",
		tags: ["pasta", "vermelha", "red", "urgente", "coral"],
		svg: folderRed,
		openSvg: folderRedOpen,
		colorable: false,
		preserveOriginalColors: true,
		defaultColor: "#F05252",
	},
	{
		id: "folder-purple",
		name: "Pasta Roxa",
		category: "colors",
		tags: ["pasta", "roxa", "violeta", "purple", "obsidian"],
		svg: folderPurple,
		openSvg: folderPurpleOpen,
		colorable: false,
		preserveOriginalColors: true,
		defaultColor: "#9B67F7",
	},
	{
		id: "folder-orange",
		name: "Pasta Laranja",
		category: "colors",
		tags: ["pasta", "laranja", "orange", "ambar"],
		svg: folderOrange,
		openSvg: folderOrangeOpen,
		colorable: false,
		preserveOriginalColors: true,
		defaultColor: "#FB8A3C",
	},
	{
		id: "folder-pink",
		name: "Pasta Rosa",
		category: "colors",
		tags: ["pasta", "rosa", "pink", "magenta"],
		svg: folderPink,
		openSvg: folderPinkOpen,
		colorable: false,
		preserveOriginalColors: true,
		defaultColor: "#F463A6",
	},
	{
		id: "folder-gray",
		name: "Pasta Cinza",
		category: "colors",
		tags: ["pasta", "cinza", "gray", "neutro", "arquivo"],
		svg: folderGray,
		openSvg: folderGrayOpen,
		colorable: false,
		preserveOriginalColors: true,
		defaultColor: "#94A3B8",
	},

	// Categorias temáticas (33 obrigatórias)
	{
		id: "cat-work",
		name: "Trabalho",
		category: "categories",
		tags: ["trabalho", "maleta", "escritorio", "carreira", "work"],
		svg: catWork,
		colorable: true,
		defaultColor: "#FB8A3C",
	},
	{
		id: "cat-projects",
		name: "Projetos",
		category: "categories",
		tags: ["projetos", "projects", "planejamento", "tarefas"],
		svg: catProjects,
		colorable: true,
		defaultColor: "#9B67F7",
	},
	{
		id: "cat-studies",
		name: "Estudos",
		category: "categories",
		tags: ["estudos", "capelo", "formatura", "aprendizado", "cursos"],
		svg: catStudies,
		colorable: true,
		defaultColor: "#4C8BF5",
	},
	{
		id: "cat-school",
		name: "Escola",
		category: "categories",
		tags: ["escola", "ensino", "aulas", "colegio", "school"],
		svg: catSchool,
		colorable: true,
		defaultColor: "#38BDF8",
	},
	{
		id: "cat-university",
		name: "Faculdade",
		category: "categories",
		tags: ["faculdade", "universidade", "academico", "graduacao", "university"],
		svg: catUniversity,
		colorable: true,
		defaultColor: "#6366F1",
	},
	{
		id: "cat-documents",
		name: "Documentos",
		category: "categories",
		tags: ["documentos", "docs", "arquivos", "contratos", "texto"],
		svg: catDocuments,
		colorable: true,
		defaultColor: "#4C8BF5",
	},
	{
		id: "cat-images",
		name: "Imagens",
		category: "categories",
		tags: ["imagens", "galeria", "ilustracoes", "design", "images"],
		svg: catImages,
		colorable: true,
		defaultColor: "#38BDF8",
	},
	{
		id: "cat-photos",
		name: "Fotografias",
		category: "categories",
		tags: ["fotografias", "fotos", "camera", "photos", "album"],
		svg: catPhotos,
		colorable: true,
		defaultColor: "#0EA5E9",
	},
	{
		id: "cat-videos",
		name: "Vídeos",
		category: "categories",
		tags: ["videos", "filmes", "cinema", "edicao", "movies"],
		svg: catVideos,
		colorable: true,
		defaultColor: "#F05252",
	},
	{
		id: "cat-music",
		name: "Música",
		category: "categories",
		tags: ["musica", "audio", "som", "playlist", "music"],
		svg: catMusic,
		colorable: true,
		defaultColor: "#F463A6",
	},
	{
		id: "cat-downloads",
		name: "Downloads",
		category: "categories",
		tags: ["downloads", "baixados", "transferencias"],
		svg: catDownloads,
		colorable: true,
		defaultColor: "#2DD4BF",
	},
	{
		id: "cat-archives",
		name: "Arquivos Compactados",
		category: "categories",
		tags: ["compactados", "zip", "rar", "pacotes", "archives"],
		svg: catArchives,
		colorable: true,
		defaultColor: "#EAB308",
	},
	{
		id: "cat-programming",
		name: "Programação",
		category: "categories",
		tags: ["programacao", "codigo", "dev", "software", "code"],
		svg: catProgramming,
		colorable: true,
		defaultColor: "#6366F1",
	},
	{
		id: "cat-web-dev",
		name: "Desenvolvimento Web",
		category: "categories",
		tags: ["web", "internet", "sites", "frontend", "backend", "html", "css"],
		svg: catWebDev,
		colorable: true,
		defaultColor: "#38BDF8",
	},
	{
		id: "cat-wordpress",
		name: "WordPress",
		category: "categories",
		tags: ["wordpress", "wp", "blog", "cms", "plugins", "temas"],
		svg: catWordPress,
		colorable: true,
		defaultColor: "#2563EB",
	},
	{
		id: "cat-flutter",
		name: "Flutter",
		category: "categories",
		tags: ["flutter", "dart", "mobile", "apps", "android", "ios"],
		svg: catFlutter,
		colorable: true,
		defaultColor: "#38BDF8",
	},
	{
		id: "cat-database",
		name: "Banco de Dados",
		category: "categories",
		tags: ["banco", "dados", "sql", "database", "servidor", "postgres"],
		svg: catDatabase,
		colorable: true,
		defaultColor: "#9B67F7",
	},
	{
		id: "cat-finances",
		name: "Finanças",
		category: "categories",
		tags: ["financas", "grafico", "investimentos", "orcamento", "contabilidade"],
		svg: catFinances,
		colorable: true,
		defaultColor: "#34C76A",
	},
	{
		id: "cat-money",
		name: "Dinheiro",
		category: "categories",
		tags: ["dinheiro", "pagamentos", "receitas", "despesas", "carteira"],
		svg: catMoney,
		colorable: true,
		defaultColor: "#16A34A",
	},
	{
		id: "cat-health",
		name: "Saúde",
		category: "categories",
		tags: ["saude", "medicina", "exames", "bem-estar", "treino", "health"],
		svg: catHealth,
		colorable: true,
		defaultColor: "#F05252",
	},
	{
		id: "cat-family",
		name: "Família",
		category: "categories",
		tags: ["familia", "casa", "lar", "parentes", "family"],
		svg: catFamily,
		colorable: true,
		defaultColor: "#FB8A3C",
	},
	{
		id: "cat-personal",
		name: "Pessoal",
		category: "categories",
		tags: ["pessoal", "perfil", "privado", "vida", "personal"],
		svg: catPersonal,
		colorable: true,
		defaultColor: "#9B67F7",
	},
	{
		id: "cat-travel",
		name: "Viagens",
		category: "categories",
		tags: ["viagens", "roteiros", "ferias", "passagens", "travel"],
		svg: catTravel,
		colorable: true,
		defaultColor: "#38BDF8",
	},
	{
		id: "cat-ideas",
		name: "Ideias",
		category: "categories",
		tags: ["ideias", "lampada", "brainstorm", "criatividade", "inovacao"],
		svg: catIdeas,
		colorable: true,
		defaultColor: "#F7C844",
	},
	{
		id: "cat-notes",
		name: "Anotações",
		category: "categories",
		tags: ["anotacoes", "notas", "caderno", "diario", "notes"],
		svg: catNotes,
		colorable: true,
		defaultColor: "#94A3B8",
	},
	{
		id: "cat-books",
		name: "Livros",
		category: "categories",
		tags: ["livros", "leitura", "biblioteca", "resumos", "books"],
		svg: catBooks,
		colorable: true,
		defaultColor: "#EAB308",
	},
	{
		id: "cat-research",
		name: "Pesquisa",
		category: "categories",
		tags: ["pesquisa", "lupa", "artigos", "ciencia", "referencias", "research"],
		svg: catResearch,
		colorable: true,
		defaultColor: "#4C8BF5",
	},
	{
		id: "cat-clients",
		name: "Clientes",
		category: "categories",
		tags: ["clientes", "pessoas", "equipe", "crm", "contatos", "clients"],
		svg: catClients,
		colorable: true,
		defaultColor: "#FB8A3C",
	},
	{
		id: "cat-companies",
		name: "Empresas",
		category: "categories",
		tags: ["empresas", "negocios", "corporativo", "cnpj", "companies"],
		svg: catCompanies,
		colorable: true,
		defaultColor: "#64748B",
	},
	{
		id: "cat-backup",
		name: "Backup",
		category: "categories",
		tags: ["backup", "nuvem", "cloud", "seguranca", "sync"],
		svg: catBackup,
		colorable: true,
		defaultColor: "#38BDF8",
	},
	{
		id: "cat-settings",
		name: "Configurações",
		category: "categories",
		tags: ["configuracoes", "sistema", "ajustes", "engrenagem", "templates"],
		svg: catSettings,
		colorable: true,
		defaultColor: "#94A3B8",
	},
	{
		id: "cat-favorites",
		name: "Favoritos",
		category: "categories",
		tags: ["favoritos", "estrela", "importantes", "destaques", "favorites"],
		svg: catFavorites,
		colorable: true,
		defaultColor: "#F7C844",
	},
	{
		id: "cat-archive-box",
		name: "Arquivo Morto",
		category: "categories",
		tags: ["arquivo", "morto", "antigos", "historico", "archive", "caixa"],
		svg: catArchiveBox,
		colorable: true,
		defaultColor: "#64748B",
	},

	// Segurança da Informação, Wi-Fi & Pentest
	{
		id: "sec-wifi",
		name: "Segurança Wi-Fi",
		category: "security",
		tags: ["wifi", "wi-fi", "wireless", "wpa", "wpa2", "wpa3", "seguranca", "redes", "wlan"],
		svg: secWifi,
		colorable: true,
		defaultColor: "#38BDF8",
	},
	{
		id: "sec-wifi-audit",
		name: "Auditoria Wi-Fi / Aircrack",
		category: "security",
		tags: [
			"aircrack",
			"aircrack-ng",
			"airodump",
			"aireplay",
			"airmon",
			"wifi",
			"wi-fi",
			"auditoria",
			"deauth",
			"pentest",
		],
		svg: secWifiAudit,
		colorable: true,
		defaultColor: "#F05252",
	},
	{
		id: "sec-packets",
		name: "Captura de Pacotes",
		category: "security",
		tags: ["wireshark", "tcpdump", "pcap", "pacotes", "sniffing", "rede", "trafego", "monitor"],
		svg: secPackets,
		colorable: true,
		defaultColor: "#38BDF8",
	},
	{
		id: "sec-pentest",
		name: "Pentest / Alvo",
		category: "security",
		tags: ["pentest", "redteam", "red team", "alvo", "target", "ataque", "offsec", "hacking"],
		svg: secPentest,
		colorable: true,
		defaultColor: "#F05252",
	},
	{
		id: "sec-crypto",
		name: "Criptografia & Senhas",
		category: "security",
		tags: ["criptografia", "crypto", "hash", "hashcat", "john", "senhas", "aes", "rsa", "cadeado"],
		svg: secCrypto,
		colorable: true,
		defaultColor: "#EAB308",
	},
	{
		id: "sec-handshake",
		name: "Handshake & Chaves",
		category: "security",
		tags: ["handshake", "pmkid", "chaves", "ssh", "key", "autenticacao", "wpa", "credenciais"],
		svg: secHandshake,
		colorable: true,
		defaultColor: "#F7C844",
	},
	{
		id: "sec-firewall",
		name: "Firewall & Defesa",
		category: "security",
		tags: ["firewall", "blueteam", "blue team", "defesa", "iptables", "ufw", "waf", "soc"],
		svg: secFirewall,
		colorable: true,
		defaultColor: "#FB8A3C",
	},
	{
		id: "sec-nmap",
		name: "Varredura / Nmap",
		category: "security",
		tags: ["nmap", "scan", "varredura", "radar", "portas", "recon", "enumeracao", "hosts"],
		svg: secNmap,
		colorable: true,
		defaultColor: "#34C76A",
	},
	{
		id: "sec-bug",
		name: "Vulnerabilidade / Exploit",
		category: "security",
		tags: ["exploit", "bug", "cve", "vulnerabilidade", "metasploit", "burp", "owasp", "bounty"],
		svg: secBug,
		colorable: true,
		defaultColor: "#F05252",
	},
	{
		id: "sec-malware",
		name: "Análise de Malware",
		category: "security",
		tags: ["malware", "engenharia reversa", "reversing", "virus", "sandbox", "alerta", "ameaca"],
		svg: secMalware,
		colorable: true,
		defaultColor: "#FB8A3C",
	},
	{
		id: "sec-root-shell",
		name: "Root Shell / Kali",
		category: "security",
		tags: ["kali", "root", "shell", "sudo", "privesc", "escalacao", "terminal", "bash"],
		svg: secRootShell,
		colorable: true,
		defaultColor: "#34C76A",
	},
	{
		id: "sec-vpn",
		name: "VPN & Túnel Seguro",
		category: "security",
		tags: ["vpn", "openvpn", "wireguard", "tunel", "proxy", "tor", "anonimato", "privacidade"],
		svg: secVpn,
		colorable: true,
		defaultColor: "#6366F1",
	},
	{
		id: "sec-router",
		name: "Roteador / Access Point",
		category: "security",
		tags: ["roteador", "router", "ap", "access point", "redes", "gateway", "lan", "bssid"],
		svg: secRouter,
		colorable: true,
		defaultColor: "#4C8BF5",
	},
	{
		id: "sec-rf",
		name: "Rádio / SDR / Monitor",
		category: "security",
		tags: ["rf", "sdr", "antena", "radio", "frequencia", "monitor mode", "bluetooth", "flipper"],
		svg: secRf,
		colorable: true,
		defaultColor: "#9B67F7",
	},
	{
		id: "sec-forensics",
		name: "Forense Digital",
		category: "security",
		tags: ["forense", "forensics", "dfir", "evidencias", "investigacao", "biometria", "logs"],
		svg: secForensics,
		colorable: true,
		defaultColor: "#2DD4BF",
	},
	{
		id: "sec-ctf",
		name: "CTF & Laboratórios",
		category: "security",
		tags: ["ctf", "htb", "hackthebox", "tryhackme", "flag", "desafios", "writeups", "labs"],
		svg: secCtf,
		colorable: true,
		defaultColor: "#34C76A",
	},
	{
		id: "sec-osint",
		name: "OSINT & Reconhecimento",
		category: "security",
		tags: ["osint", "recon", "inteligencia", "investigacao", "fontes abertas", "shodan"],
		svg: secOsint,
		colorable: true,
		defaultColor: "#38BDF8",
	},
	{
		id: "sec-wordlist",
		name: "Wordlists & Dicionários",
		category: "security",
		tags: ["wordlist", "wordlists", "rockyou", "dicionario", "brute force", "seclists", "senhas"],
		svg: secWordlist,
		colorable: true,
		defaultColor: "#94A3B8",
	},

	// Programação & Infraestrutura
	{
		id: "dev-terminal",
		name: "Terminal & CLI",
		category: "dev",
		tags: ["terminal", "cli", "bash", "zsh", "powershell", "comandos", "shell"],
		svg: devTerminal,
		colorable: true,
		defaultColor: "#34C76A",
	},
	{
		id: "dev-linux",
		name: "Linux & Sistemas",
		category: "dev",
		tags: ["linux", "ubuntu", "debian", "arch", "kali", "kernel", "sistema operacional", "sysadmin"],
		svg: devLinux,
		colorable: true,
		defaultColor: "#F7C844",
	},
	{
		id: "dev-git",
		name: "Git & Repositórios",
		category: "dev",
		tags: ["git", "github", "gitlab", "branch", "versionamento", "repos", "commits"],
		svg: devGit,
		colorable: true,
		defaultColor: "#FB8A3C",
	},
	{
		id: "dev-python",
		name: "Python",
		category: "dev",
		tags: ["python", "py", "scripts", "automacao", "scapy", "dados", "ia"],
		svg: devPython,
		colorable: true,
		defaultColor: "#4C8BF5",
	},
	{
		id: "dev-java",
		name: "Java & JVM",
		category: "dev",
		tags: ["java", "jvm", "spring", "kotlin", "android", "maven", "gradle"],
		svg: devJava,
		colorable: true,
		defaultColor: "#FB8A3C",
	},
	{
		id: "dev-api",
		name: "APIs & Integrações",
		category: "dev",
		tags: ["api", "rest", "graphql", "webhook", "endpoints", "http", "backend"],
		svg: devApi,
		colorable: true,
		defaultColor: "#9B67F7",
	},
	{
		id: "dev-containers",
		name: "Containers & Docker",
		category: "dev",
		tags: ["docker", "container", "containers", "kubernetes", "compose", "devops"],
		svg: devContainers,
		colorable: true,
		defaultColor: "#38BDF8",
	},
	{
		id: "dev-server",
		name: "Servidores & Homelab",
		category: "dev",
		tags: ["servidor", "servidores", "server", "homelab", "infra", "redes", "vps"],
		svg: devServer,
		colorable: true,
		defaultColor: "#64748B",
	},
	{
		id: "dev-vm",
		name: "Máquinas Virtuais",
		category: "dev",
		tags: ["vm", "vms", "virtualbox", "vmware", "kvm", "proxmox", "laboratorio", "virtualizacao"],
		svg: devVm,
		colorable: true,
		defaultColor: "#6366F1",
	},
	{
		id: "dev-cloud",
		name: "Cloud & DevOps",
		category: "dev",
		tags: ["cloud", "aws", "azure", "gcp", "devops", "nuvem", "infraestrutura"],
		svg: devCloud,
		colorable: true,
		defaultColor: "#38BDF8",
	},
	{
		id: "dev-scripts",
		name: "Scripts & Automação",
		category: "dev",
		tags: ["scripts", "automacao", "bash", "powershell", "ferramentas", "tools", "macros"],
		svg: devScripts,
		colorable: true,
		defaultColor: "#EAB308",
	},
	{
		id: "dev-hardware",
		name: "Hardware & IoT",
		category: "dev",
		tags: ["hardware", "iot", "esp32", "arduino", "raspberry", "eletronica", "chip", "embarcados"],
		svg: devHardware,
		colorable: true,
		defaultColor: "#2DD4BF",
	},

	// Genéricos
	{
		id: "gen-tag",
		name: "Etiqueta",
		category: "generic",
		tags: ["etiqueta", "tag", "rotulo", "generico"],
		svg: genTag,
		colorable: true,
	},
	{
		id: "gen-box",
		name: "Pacote",
		category: "generic",
		tags: ["pacote", "caixa", "cubo", "modulo", "generico"],
		svg: genBox,
		colorable: true,
	},
	{
		id: "gen-bolt",
		name: "Rápido",
		category: "generic",
		tags: ["raio", "rapido", "acao", "energia", "generico"],
		svg: genBolt,
		colorable: true,
		defaultColor: "#F7C844",
	},
	{
		id: "gen-shield",
		name: "Protegido",
		category: "generic",
		tags: ["escudo", "privado", "seguranca", "cofre", "generico"],
		svg: genShield,
		colorable: true,
		defaultColor: "#34C76A",
	},
	{
		id: "gen-calendar",
		name: "Agenda",
		category: "generic",
		tags: ["calendario", "agenda", "datas", "eventos", "generico"],
		svg: genCalendar,
		colorable: true,
		defaultColor: "#4C8BF5",
	},
	{
		id: "gen-inbox",
		name: "Caixa de Entrada",
		category: "generic",
		tags: ["inbox", "entrada", "triagem", "captura", "generico"],
		svg: genInbox,
		colorable: true,
	},
	{
		id: "gen-rocket",
		name: "Lançamento",
		category: "generic",
		tags: ["foguete", "lancamento", "metas", "startup", "generico"],
		svg: genRocket,
		colorable: true,
		defaultColor: "#F05252",
	},
	{
		id: "gen-compass",
		name: "Exploração",
		category: "generic",
		tags: ["bussola", "exploracao", "mapa", "guia", "generico"],
		svg: genCompass,
		colorable: true,
	},

	// Arquivos complementares
	{
		id: "file-markdown",
		name: "Documento Markdown",
		category: "files",
		tags: ["markdown", "md", "nota", "arquivo"],
		svg: fileMarkdown,
		colorable: true,
	},
	{
		id: "file-code",
		name: "Arquivo de Código",
		category: "files",
		tags: ["codigo", "script", "arquivo", "dev"],
		svg: fileCode,
		colorable: true,
	},
	{
		id: "file-media",
		name: "Arquivo de Mídia",
		category: "files",
		tags: ["midia", "video", "audio", "arquivo"],
		svg: fileMedia,
		colorable: true,
	},
	{
		id: "file-archive",
		name: "Arquivo Zip",
		category: "files",
		tags: ["zip", "compactado", "arquivo"],
		svg: fileArchive,
		colorable: true,
	},
];

export class IconLibrary {
	private builtinMap: Map<string, IconDefinition>;
	private customMap: Map<string, IconDefinition>;

	constructor(customIcons: CustomSvgIcon[] = []) {
		this.builtinMap = new Map();
		for (const icon of BUILTIN_ICONS) {
			this.builtinMap.set(icon.id, icon);
		}
		this.customMap = new Map();
		this.setCustomIcons(customIcons);
	}

	/**
	 * Carrega e valida os ícones importados pelo usuário.
	 */
	setCustomIcons(customIcons: CustomSvgIcon[]): void {
		this.customMap.clear();
		for (const item of customIcons) {
			const cleanClosed = sanitizeSvg(item.svg);
			if (!cleanClosed.ok || !cleanClosed.sanitizedSvg) {
				continue;
			}
			let cleanOpenSvg: string | undefined;
			if (item.openSvg) {
				const openResult = sanitizeSvg(item.openSvg);
				if (openResult.ok && openResult.sanitizedSvg) {
					cleanOpenSvg = openResult.sanitizedSvg;
				}
			}
			this.customMap.set(item.id, {
				id: item.id,
				name: item.name,
				category: "custom",
				tags: ["custom", "importado", item.name.toLowerCase()],
				svg: cleanClosed.sanitizedSvg,
				openSvg: cleanOpenSvg,
				colorable: item.colorable,
				isCustom: true,
			});
		}
	}

	/**
	 * Retorna o ID do ícone de pasta padrão correspondente a um estilo visual.
	 */
	getDefaultFolderIconIdForStyle(style: FolderVisualStyle): string {
		switch (style) {
			case "soft3d":
				return "folder-soft3d";
			case "minimal":
				return "folder-minimal";
			case "monochrome":
				return "folder-mono";
			case "win11":
			default:
				return "folder-win11";
		}
	}

	getIconById(id: string): IconDefinition | undefined {
		return this.customMap.get(id) ?? this.builtinMap.get(id);
	}

	getAllIcons(): IconDefinition[] {
		return [...this.builtinMap.values(), ...this.customMap.values()];
	}

	getIconsByCategory(category: IconCategory | "all"): IconDefinition[] {
		if (category === "all") {
			return this.getAllIcons();
		}
		return this.getAllIcons().filter((icon) => icon.category === category);
	}

	searchIcons(query: string, category: IconCategory | "all" = "all"): IconDefinition[] {
		const pool = this.getIconsByCategory(category);
		const normalizedQuery = query
			.trim()
			.toLowerCase()
			.normalize("NFD")
			.replace(/[\u0300-\u036f]/g, "");

		if (!normalizedQuery) {
			return pool;
		}

		return pool.filter((icon) => {
			const haystack = [icon.name, icon.id, ...icon.tags]
				.join(" ")
				.toLowerCase()
				.normalize("NFD")
				.replace(/[\u0300-\u036f]/g, "");
			return haystack.includes(normalizedQuery);
		});
	}

	getBuiltinCount(): number {
		return this.builtinMap.size;
	}

	getCustomCount(): number {
		return this.customMap.size;
	}
}
