import Link from 'next/link';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { buttonVariants } from 'fumadocs-ui/components/ui/button';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import schemaInventory from '@/content/schema-inventory.json';
import { baseOptions } from '@/lib/layout.shared';
import { serializeJsonLd, websiteJsonLd } from '@/lib/metadata';

type Language = 'zh' | 'en' | 'de' | 'fr';

interface SystemLayer {
  code: string;
  title: string;
  description: string;
}

interface AudienceItem {
  role: string;
  title: string;
  description: string;
}

interface WorkflowEntry {
  code: string;
  title: string;
  description: string;
  href: string;
  label: string;
}

interface ExampleStep {
  step: string;
  title: string;
  description: string;
}

interface RelatedLink {
  label: string;
  title: string;
  description: string;
  url: string;
}

interface HomeCopy {
  eyebrow: string;
  title: string;
  titleParts?: readonly [string, string, string];
  description: string;
  primary: string;
  secondary: string;
  systemLabel: string;
  systemTitle: string;
  layers: [SystemLayer, SystemLayer, SystemLayer];
  capabilitiesLabel: string;
  capabilities: [string, string, string, string];
  pathsEyebrow: string;
  pathsTitle: string;
  pathsDescription: string;
  paths: Array<{ title: string; description: string; slug: string; label: string }>;
  orientationEyebrow: string;
  orientationTitle: string;
  orientationDescription: string;
  audienceTitle: string;
  audiences: [AudienceItem, AudienceItem, AudienceItem];
  workflowsTitle: string;
  workflowsDescription: string;
  workflows: [WorkflowEntry, WorkflowEntry, WorkflowEntry, WorkflowEntry];
  exampleTitle: string;
  exampleDescription: string;
  exampleSteps: [ExampleStep, ExampleStep, ExampleStep, ExampleStep];
  relatedEyebrow: string;
  relatedTitle: string;
  relatedDescription: string;
  related: [RelatedLink, RelatedLink, RelatedLink, RelatedLink, RelatedLink];
  closingTitle: string;
  closingDescription: string;
  closingAction: string;
}

const versionedSpecVersion = schemaInventory.versionedSpecs[0]?.version ?? '0.1.0';

const copy: Record<Language, HomeCopy> = {
  zh: {
    eyebrow: 'TIDAS · 天工数据系统',
    title: '让 LCA 数据按同一套规则保存、检查和交换',
    titleParts: ['让 LCA 数据', '按同一套规则', '保存、检查和交换'],
    description:
      'TIDAS 规定过程、流、单位、来源以及它们之间的引用怎样写入同一套数据结构。不同团队和软件因此更容易保存、检查、转换和交换 LCA 数据。它不会替代系统边界、分配、数据质量或评审等专业判断。',
    primary: '先了解 TIDAS',
    secondary: '查看数据结构',
    systemLabel: 'TIDAS 把 LCA 工作要求、数据填写规则和参考数据连接起来；工具帮助检查格式与引用。',
    systemTitle: 'TIDAS 包含什么',
    layers: [
      { code: 'LCA', title: 'LCA 工作要求', description: '说明数据为什么创建、适用于哪里，以及需要怎样的质量和评审' },
      { code: '数据结构', title: '数据填写规则', description: `${schemaInventory.counts.contractSchemas} 组检查规则说明字段、取值和引用怎样组织` },
      { code: '参考数据', title: '参考数据', description: '统一分类、单位和基础数据，方便不同系统交换' },
    ],
    capabilitiesLabel: '可以做什么',
    capabilities: ['整理', '检查', '转换', '交换'],
    pathsEyebrow: '你想完成什么？',
    pathsTitle: '从当前任务开始',
    pathsDescription: '选择最接近你现在工作的入口；遇到术语时可随时查看集中解释。',
    paths: [
      { title: '第一次了解 TIDAS', description: '先看 TIDAS 解决什么问题，以及它和 LCA 方法、工具、数据资源的关系。', slug: 'intro', label: '入门' },
      { title: '查看数据怎样填写', description: '了解过程、流、单位、来源和相互引用怎样统一整理。', slug: 'core-modules', label: '数据结构' },
      { title: '检查或转换数据', description: '用 TIDAS 工具检查文件结构和引用，或在 TIDAS 与 eILCD 之间转换。', slug: 'tool', label: '工具' },
      { title: '查术语和缩写', description: '集中查看 LCA、LCI、LCIA、功能单位、系统边界等概念。', slug: 'glossary', label: '术语' },
    ],
    orientationEyebrow: '为什么需要 TIDAS',
    orientationTitle: '面向 LCA 实践者、数据团队与开发者的开放数据体系',
    orientationDescription: `不同机构和软件记录生命周期清单（LCI）时常使用各自表格或专有格式，导致过程、流、单位和来源难以核对与复用。TIDAS 用开放的 JSON 数据结构表达常见 ILCD 概念，覆盖 ${schemaInventory.counts.datasetObjects} 类数据集对象、${schemaInventory.counts.classificationVocabularies} 份分类词表和 ${schemaInventory.counts.sharedTypes} 份共享数据类型定义（共 ${schemaInventory.counts.contractSchemas} 组公开校验文件），配合开源工具与参考数据，支持跨团队整理、检查与交换。`,
    audienceTitle: '谁会用到 TIDAS',
    audiences: [
      {
        role: 'LCA 从业者与建库团队',
        title: '按统一字段整理过程与清单',
        description: '把过程、产品流、基本流、单位组、来源和联系人按一致结构录入，减少跨项目合并与人工对表成本，同时清晰保留地理、时间与来源说明。',
      },
      {
        role: '软件与平台开发者',
        title: '基于公开 Schema 与 SDK 集成',
        description: '直接引用开源 JSON Schema 和类型化 SDK 校验输入输出、驱动表单或对接现有数据库，无需为每套 LCA 软件重复编写解析规则。',
      },
      {
        role: '数据维护与审核人员',
        title: '先做自动结构核查，再衔接专业评审',
        description: '先用命令行工具批量发现缺失字段、断链引用和格式问题，需要时转换 TIDAS 与 eILCD，再由专业人员独立评估系统边界、分配与数据质量。',
      },
    ],
    workflowsTitle: '按工作环节进入对应入口',
    workflowsDescription: '从数据结构规范、类型化 SDK、命令行工具到数据关系与参考包，按当前需求进入相应文档或代码仓库。',
    workflows: [
      {
        code: '规范与 SCHEMA',
        title: '浏览 JSON Schema 与版本化发布',
        description: `查阅 ${schemaInventory.counts.datasetObjects} 类核心数据集对象、${schemaInventory.counts.classificationVocabularies} 份分类词表和共享类型定义，或下载固定摘要的 ${versionedSpecVersion} 版本化规范文件。`,
        href: '/zh/docs/core-modules/schema/tidas-schema-intro/',
        label: '查看数据结构',
      },
      {
        code: '类型化 SDK',
        title: '在应用代码中使用 TIDAS SDK',
        description: '访问开源 tidas-sdks 仓库获取基于 TIDAS 规范生成的类型定义与开发包，并结合本站集成说明接入业务系统。',
        href: 'https://github.com/tiangong-lca/tidas-sdks',
        label: '打开 GitHub 仓库',
      },
      {
        code: '命令行工具',
        title: '用 tidas CLI 校验、转换与打包',
        description: '通过跨平台单文件命令行工具运行 validate、convert、import、export 等统一子命令，离线核查数据包并支持与 eILCD 互通。',
        href: '/zh/docs/tool/tidas-tool-intro/',
        label: '查看工具文档',
      },
      {
        code: '数据关系与参考',
        title: '理解模型、过程与流的引用方式',
        description: '了解过程如何引用流、流属性、单位组和来源，以及基础参考数据包如何让不同数据集共享一致名称与编号。',
        href: '/zh/docs/core-modules/data-relationships/',
        label: '查看数据关系',
      },
    ],
    exampleTitle: '最小工作流：一个 TIDAS 数据包如何运转',
    exampleDescription: '从单个过程记录出发，只需四步即可把零散表格整理成可检查、可交换的标准数据包。',
    exampleSteps: [
      {
        step: '01',
        title: '建立过程数据集',
        description: '记录一项生产或服务活动的投入产出交换、适用地理与时间范围、技术描述以及资料来源。',
      },
      {
        step: '02',
        title: '补齐关联引用文件',
        description: '加入该过程引用的流、流属性、单位组、联系人和来源文件，使标识符、版本与分类编号一一对应。',
      },
      {
        step: '03',
        title: '执行结构与跨文件检查',
        description: '先运行 tidas validate --schema-only 定位字段问题，再执行完整 tidas validate 核对跨文件引用，需要时用 tidas convert 转换为 eILCD。',
      },
      {
        step: '04',
        title: '补充质量说明与专业评审',
        description: '把结构检查通过、文档完整、数据质量评估与独立专业评审分开记录，确保方法论判断由专业人员负责。',
      },
    ],
    relatedEyebrow: '天工生态站点',
    relatedTitle: '查找数据、知识库与配套规则',
    relatedDescription: '按需前往公开数据目录、方法论知识库、平台文档、产品类别规则或 ILCD 数据节点。',
    related: [
      { label: '查找数据', title: '天工 LCA 数据目录', description: '在天工 LCA 公开门户浏览过程与流记录，核对适用范围、背景数据与许可条件。', url: 'https://www.tiangong.earth/zh-CN/lca-database' },
      { label: '知识库', title: '天工 LCA 知识库', description: '系统阅读生命周期评价基础概念、系统边界与背景数据库对比章节。', url: 'https://prism.tiangong.earth/' },
      { label: '平台文档', title: '天工 LCA 文档', description: '查阅天工 LCA 平台操作、建模流程、API、CLI、MCP 与部署指南。', url: 'https://docs.tiangong.earth/' },
      { label: '方法规则', title: '天工 PCR', description: '按产品类别查阅产品类别规则（PCR）、核算范围、参考流与数据收集要求。', url: 'https://pcr.tiangong.earth/' },
      { label: '数据分发', title: '天工生命周期数据网络', description: '查看公开 ILCD 数据节点上可获取的数据集、可用版本与访问条件。', url: 'https://lcdn.tiangong.earth/' },
    ],
    closingTitle: '第一次来？先用两分钟了解 TIDAS',
    closingDescription: '先了解它能帮你整理和交换什么，也了解哪些 LCA 判断仍需要专业人员完成。',
    closingAction: '阅读简介',
  },
  en: {
    eyebrow: 'TIDAS · TianGong Data System',
    title: 'Save, check, and exchange LCA data with one shared set of rules',
    description:
      'TIDAS defines how processes, flows, units, sources, and their references are stored in a shared data structure. This makes LCA data easier to save, check, convert, and exchange across teams and software. It does not replace professional judgement about the system boundary, allocation, data quality, or review.',
    primary: 'What is TIDAS?',
    secondary: 'See how data is organized',
    systemLabel: 'TIDAS connects LCA work requirements, data-entry rules, and reference data; tools help check file structure and references.',
    systemTitle: 'What TIDAS contains',
    layers: [
      { code: 'LCA', title: 'LCA work requirements', description: 'Why data is created, where it applies, and what quality and review it needs' },
      { code: 'STRUCTURE', title: 'Data-entry rules', description: `${schemaInventory.counts.contractSchemas} sets of checks describe fields, values, and references` },
      { code: 'REFERENCE', title: 'Reference data', description: 'Shared classifications, units, and base data support exchange between systems' },
    ],
    capabilitiesLabel: 'What it helps you do',
    capabilities: ['Organize', 'Check', 'Convert', 'Exchange'],
    pathsEyebrow: 'What do you want to do?',
    pathsTitle: 'Start with your current task',
    pathsDescription: 'Choose the closest task. Open the glossary whenever an LCA term is new to you.',
    paths: [
      { title: 'Learn what TIDAS is', description: 'See the problem TIDAS solves and how it relates to LCA methods, tools, and data resources.', slug: 'intro', label: 'START' },
      { title: 'See how data is organized', description: 'Learn how processes, flows, units, sources, and links are recorded consistently.', slug: 'core-modules', label: 'STRUCTURE' },
      { title: 'Check or convert data', description: 'Use TIDAS tools to check file structure and links, or convert between TIDAS and eILCD.', slug: 'tool', label: 'TOOLS' },
      { title: 'Look up terms and abbreviations', description: 'Find plain explanations of LCA, LCI, LCIA, functional units, system boundaries, and more.', slug: 'glossary', label: 'TERMS' },
    ],
    orientationEyebrow: 'Why TIDAS exists',
    orientationTitle: 'An open data system for LCA practitioners, database teams, and developers',
    orientationDescription: `Teams and software tools often store life cycle inventory (LCI) records in incompatible spreadsheets or vendor-specific exports, making processes, flows, units, and sources hard to audit and reuse. TIDAS expresses common ILCD concepts in open JSON structures covering ${schemaInventory.counts.datasetObjects} dataset object types, ${schemaInventory.counts.classificationVocabularies} classification vocabularies, and ${schemaInventory.counts.sharedTypes} shared data-types file (${schemaInventory.counts.contractSchemas} public validation files in total), paired with open tools and reference data.`,
    audienceTitle: 'Who uses TIDAS',
    audiences: [
      {
        role: 'LCA practitioners & database teams',
        title: 'Organize processes and inventories consistently',
        description: 'Record processes, product and elementary flows, unit groups, sources, and contacts with shared fields and identifiers while keeping geography, time coverage, and provenance clear.',
      },
      {
        role: 'Software & platform developers',
        title: 'Integrate with open Schemas and typed SDKs',
        description: 'Use public JSON Schemas and typed SDK packages to validate inputs, drive forms, and connect existing databases without writing custom parsers for every LCA tool.',
      },
      {
        role: 'Data maintainers & reviewers',
        title: 'Automate structural checks before critical review',
        description: 'Run command-line checks to catch missing fields, broken cross-file links, and format issues—and convert between TIDAS and eILCD when needed—while leaving system boundaries, allocation, and quality judgement to qualified reviewers.',
      },
    ],
    workflowsTitle: 'Workflow entry points across the ecosystem',
    workflowsDescription: 'Jump straight to the specification Schemas, typed SDKs, command-line toolkit, or data-relationship reference.',
    workflows: [
      {
        code: 'SPEC & SCHEMAS',
        title: 'Explore JSON Schemas and versioned releases',
        description: `Inspect ${schemaInventory.counts.datasetObjects} dataset object types, ${schemaInventory.counts.classificationVocabularies} classification vocabularies, and shared types, or download the pinned ${versionedSpecVersion} archive.`,
        href: '/en/docs/core-modules/schema/tidas-schema-intro/',
        label: 'View Schemas',
      },
      {
        code: 'TYPED SDKS',
        title: 'Build with generated TIDAS SDKs',
        description: 'Visit the open-source tidas-sdks repository for typed packages generated from the TIDAS specification, alongside the site integration guides.',
        href: 'https://github.com/tiangong-lca/tidas-sdks',
        label: 'Open GitHub repo',
      },
      {
        code: 'CLI TOOLKIT',
        title: 'Validate, convert, and package with tidas CLI',
        description: 'Use the cross-platform single-binary CLI commands (validate, convert, import, export) to verify packages offline and interoperate with eILCD.',
        href: '/en/docs/tool/tidas-tool-intro/',
        label: 'Read CLI docs',
      },
      {
        code: 'DATA & LINKS',
        title: 'See how models, processes, and flows connect',
        description: 'Understand how processes reference flows, flow properties, unit groups, and sources, and how reference packages align names and identifiers.',
        href: '/en/docs/core-modules/data-relationships/',
        label: 'Explore relationships',
      },
    ],
    exampleTitle: 'Minimal workflow: how one TIDAS data package works',
    exampleDescription: 'Start from a single process record and turn ad-hoc tables into a verifiable, exchangeable package in four steps.',
    exampleSteps: [
      {
        step: '01',
        title: 'Author a process dataset',
        description: 'Document inputs and outputs (exchanges), geography, time validity, technology description, and primary sources.',
      },
      {
        step: '02',
        title: 'Add referenced datasets',
        description: 'Include the flows, flow properties, unit groups, contacts, and sources referenced by the process so IDs, versions, and classifications match.',
      },
      {
        step: '03',
        title: 'Run structural and package checks',
        description: 'Use tidas validate --schema-only for field issues, run full tidas validate to verify cross-file links, and run tidas convert when eILCD exchange is needed.',
      },
      {
        step: '04',
        title: 'Record quality and review separately',
        description: 'Keep structural validation, documentation completeness, data quality statements, and independent critical review distinct—tools verify structure, never methodological validity.',
      },
    ],
    relatedEyebrow: 'TianGong ecosystem',
    relatedTitle: 'Find data, knowledge base, and guidance',
    relatedDescription: 'Explore public datasets, methodology monographs, platform guides, product category rules, or datasets available through the ILCD node.',
    related: [
      { label: 'Find data', title: 'TianGong LCA data catalog', description: 'Browse public process and flow records on the TianGong LCA portal and check their scope and licence.', url: 'https://www.tiangong.earth/en/lca-database' },
      { label: 'Knowledge base', title: 'TianGong LCA Knowledge Base', description: 'Read structured monographs on LCA methodology, system boundaries, and background database comparisons.', url: 'https://prism.tiangong.earth/en/' },
      { label: 'Documentation', title: 'TianGong LCA Docs', description: 'Platform workflows, modelling guides, API, CLI, MCP, and deployment documentation.', url: 'https://docs.tiangong.earth/en/' },
      { label: 'Rules', title: 'TianGong PCR', description: 'Product category rules defining scope, reference flows, and data collection requirements per product category.', url: 'https://pcr.tiangong.earth/en/' },
      { label: 'Distribution', title: 'TianGong Life Cycle Data Network', description: 'Check ILCD data node datasets, available versions, and public access conditions.', url: 'https://lcdn.tiangong.earth/' },
    ],
    closingTitle: 'New here? Understand TIDAS in two minutes',
    closingDescription: 'Learn what TIDAS can organize and exchange—and which LCA decisions still need professional judgement.',
    closingAction: 'Read the introduction',
  },
  de: {
    eyebrow: 'TIDAS · TianGong Data System',
    title: 'LCA-Daten nach gemeinsamen Regeln speichern, prüfen und austauschen',
    description:
      'TIDAS legt fest, wie Prozesse, Flüsse, Einheiten, Quellen und ihre Verweise in einer gemeinsamen Datenstruktur gespeichert werden. So lassen sich LCA-Daten leichter zwischen Teams und Software speichern, prüfen, konvertieren und austauschen. Fachliche Entscheidungen zu Systemgrenze, Allokation, Datenqualität oder Review ersetzt TIDAS nicht.',
    primary: 'Was ist TIDAS?',
    secondary: 'Datenaufbau ansehen',
    systemLabel: 'TIDAS verbindet Anforderungen der LCA-Arbeit, Regeln für die Dateneingabe und Referenzdaten; Werkzeuge prüfen Dateistruktur und Verweise.',
    systemTitle: 'Was TIDAS umfasst',
    layers: [
      { code: 'ÖKOBILANZ', title: 'Anforderungen der LCA-Arbeit', description: 'Warum Daten erstellt werden, wo sie gelten und welche Qualität und Prüfung nötig sind' },
      { code: 'STRUKTUR', title: 'Regeln für die Dateneingabe', description: `${schemaInventory.counts.contractSchemas} Prüfsätze beschreiben Felder, Werte und Verweise` },
      { code: 'REFERENZ', title: 'Referenzdaten', description: 'Gemeinsame Klassifikationen, Einheiten und Basisdaten erleichtern den Austausch' },
    ],
    capabilitiesLabel: 'Wobei TIDAS hilft',
    capabilities: ['Ordnen', 'Prüfen', 'Konvertieren', 'Austauschen'],
    pathsEyebrow: 'Was möchten Sie tun?',
    pathsTitle: 'Mit der aktuellen Aufgabe beginnen',
    pathsDescription: 'Wählen Sie die passende Aufgabe. Unbekannte LCA-Begriffe finden Sie im Glossar.',
    paths: [
      { title: 'TIDAS kennenlernen', description: 'Erfahren Sie, welches Problem TIDAS löst und wie Methoden, Werkzeuge und Daten zusammenhängen.', slug: 'intro', label: 'START' },
      { title: 'Datenaufbau verstehen', description: 'Sehen Sie, wie Prozesse, Flüsse, Einheiten, Quellen und Verweise einheitlich erfasst werden.', slug: 'core-modules', label: 'STRUKTUR' },
      { title: 'Daten prüfen oder konvertieren', description: 'Prüfen Sie Dateistruktur und Verweise oder konvertieren Sie zwischen TIDAS und eILCD.', slug: 'tool', label: 'WERKZEUGE' },
      { title: 'Begriffe nachschlagen', description: 'Finden Sie verständliche Erklärungen zu LCA, LCI, LCIA, funktioneller Einheit und Systemgrenze.', slug: 'glossary', label: 'BEGRIFFE' },
    ],
    orientationEyebrow: 'Wozu TIDAS dient',
    orientationTitle: 'Ein offenes Datensystem für LCA-Praxis, Datenbankteams und Entwicklung',
    orientationDescription: `In vielen Projekten werden Sachbilanzdaten (LCI) in uneinheitlichen Tabellen oder softwareabhängigen Exporten abgelegt, wodurch Prozesse, Flüsse, Einheiten und Quellen schwer prüfbar und kaum wiederverwendbar sind. TIDAS bildet verbreitete ILCD-Konzepte in offenen JSON-Strukturen ab — mit ${schemaInventory.counts.datasetObjects} Datensatzobjekttypen, ${schemaInventory.counts.classificationVocabularies} Klassifikationsvokabularen und ${schemaInventory.counts.sharedTypes} gemeinsamen Datentyp-Definition (${schemaInventory.counts.contractSchemas} öffentliche Prüfdateien insgesamt), ergänzt durch offene Werkzeuge und Referenzdaten.`,
    audienceTitle: 'Wer TIDAS nutzt',
    audiences: [
      {
        role: 'LCA-Fachleute & Datenbankteams',
        title: 'Prozesse und Sachbilanzen einheitlich pflegen',
        description: 'Erfassen Sie Prozesse, Produkt- und Elementarflüsse, Einheitengruppen, Quellen und Kontakte nach gemeinsamen Regeln und dokumentieren Sie Geografie, Zeitraum und Herkunft nachvollziehbar.',
      },
      {
        role: 'Software- & Plattformentwicklung',
        title: 'Offene Schemas und typisierte SDKs einbinden',
        description: 'Nutzen Sie öffentliche JSON Schemas und typisierte SDK-Pakete für Eingabeprüfungen, Formulare und Datenbankanbindungen, ohne für jedes LCA-Programm eigene Parser zu schreiben.',
      },
      {
        role: 'Datenpflege & Review-Teams',
        title: 'Strukturprüfung automatisieren, Fachreview klar trennen',
        description: 'Erkennen Sie fehlende Felder, defekte Dateiverweise und Formatfehler per Kommandozeile und konvertieren Sie bei Bedarf zwischen TIDAS und eILCD — Systemgrenzen, Allokation und Datenqualität bleiben fachliche Entscheidungen.',
      },
    ],
    workflowsTitle: 'Einstiege nach Arbeitsbereich',
    workflowsDescription: 'Gelangen Sie direkt zu den JSON Schemas, den typisierten SDKs, dem Kommandozeilenwerkzeug oder den Datenbeziehungen.',
    workflows: [
      {
        code: 'SPEZIFIKATION & SCHEMAS',
        title: 'JSON Schemas und versionierte Freigaben erkunden',
        description: `Prüfen Sie ${schemaInventory.counts.datasetObjects} Datensatzobjekttypen, ${schemaInventory.counts.classificationVocabularies} Klassifikationsvokabulare und gemeinsame Datentypen oder laden Sie das fixierte ${versionedSpecVersion}-Archiv herunter.`,
        href: '/de/docs/core-modules/schema/tidas-schema-intro/',
        label: 'Schemas ansehen',
      },
      {
        code: 'TYPISIERTE SDKS',
        title: 'Mit generierten TIDAS-SDKs entwickeln',
        description: 'Im Open-Source-Repository tidas-sdks finden Sie typisierte Pakete auf Basis der TIDAS-Spezifikation, passend zu den Integrationsleitfäden dieser Dokumentation.',
        href: 'https://github.com/tiangong-lca/tidas-sdks',
        label: 'GitHub-Repository öffnen',
      },
      {
        code: 'CLI-WERKZEUG',
        title: 'Mit der tidas-CLI prüfen, konvertieren und packen',
        description: 'Nutzen Sie das plattformübergreifende Einzelprogramm mit validate, convert, import und export zur Offline-Prüfung und für den Austausch mit eILCD.',
        href: '/de/docs/tool/tidas-tool-intro/',
        label: 'CLI-Dokumentation lesen',
      },
      {
        code: 'DATEN & VERWEISE',
        title: 'Verstehen, wie Modelle, Prozesse und Flüsse zusammenhängen',
        description: 'Sehen Sie, wie Prozesse auf Flüsse, Flusseigenschaften, Einheitengruppen und Quellen verweisen und wie Referenzpakete Bezeichnungen vereinheitlichen.',
        href: '/de/docs/core-modules/data-relationships/',
        label: 'Datenbeziehungen ansehen',
      },
    ],
    exampleTitle: 'Minimaler Ablauf: So entsteht ein TIDAS-Datenpaket',
    exampleDescription: 'Ausgehend von einem einzelnen Prozessdatensatz entsteht in vier Schritten ein prüfbares, austauschfähiges Datenpaket.',
    exampleSteps: [
      {
        step: '01',
        title: 'Prozessdatensatz anlegen',
        description: 'Dokumentieren Sie Inputs und Outputs (Austausche), geografischen und zeitlichen Geltungsbereich, Technologie sowie Quellenangaben.',
      },
      {
        step: '02',
        title: 'Referenzierte Dateien ergänzen',
        description: 'Fügen Sie die referenzierten Flüsse, Flusseigenschaften, Einheitengruppen, Kontakte und Quellen hinzu, damit Kennungen, Versionen und Klassifikationen übereinstimmen.',
      },
      {
        step: '03',
        title: 'Struktur- und Paketprüfung ausführen',
        description: 'Prüfen Sie Felder zuerst mit tidas validate --schema-only, prüfen Sie Querverweise mit vollständigem tidas validate und konvertieren Sie bei Bedarf mit tidas convert nach eILCD.',
      },
      {
        step: '04',
        title: 'Qualität und Review gesondert festhalten',
        description: 'Halten Sie Strukturprüfung, Dokumentationsvollständigkeit, Datenqualität und unabhängige kritische Prüfung getrennt — Werkzeuge prüfen Strukturen, keine methodische Gültigkeit.',
      },
    ],
    relatedEyebrow: 'TianGong-Ökosystem',
    relatedTitle: 'Daten, Wissensbasis und Leitfäden finden',
    relatedDescription: 'Erkunden Sie öffentliche Datensätze, methodische Grundlagen, Plattformanleitungen, Produktkategorieregeln oder den ILCD-Datenknoten.',
    related: [
      { label: 'Daten finden', title: 'TianGong LCA Datenkatalog', description: 'Öffentliche Prozess- und Flussdatensätze im TianGong-LCA-Portal durchsuchen und Geltungsbereich sowie Lizenz prüfen.', url: 'https://www.tiangong.earth/de/lca-database' },
      { label: 'Wissensbasis', title: 'TianGong LCA Wissensbasis (Englisch)', description: 'Strukturierte Kapitel zu LCA-Methodik, Systemgrenzen und dem Vergleich von Hintergrunddatenbanken.', url: 'https://prism.tiangong.earth/en/' },
      { label: 'Dokumentation', title: 'TianGong LCA Dokumentation', description: 'Leitfäden zu Plattformnutzung, Modellierung, API, CLI, MCP und Bereitstellung.', url: 'https://docs.tiangong.earth/de/' },
      { label: 'Regeln', title: 'TianGong PCR (Englisch)', description: 'Produktkategorieregeln zu Anwendungsbereich, Referenzflüssen und Datenerhebung je Produktkategorie.', url: 'https://pcr.tiangong.earth/en/' },
      { label: 'Verteilung', title: 'TianGong Life Cycle Data Network', description: 'Datensätze am öffentlichen ILCD-Knoten, verfügbare Versionen und Zugangsbedingungen prüfen.', url: 'https://lcdn.tiangong.earth/' },
    ],
    closingTitle: 'Neu hier? TIDAS in zwei Minuten verstehen',
    closingDescription: 'Erfahren Sie, was TIDAS ordnen und austauschen kann und welche LCA-Entscheidungen Fachwissen erfordern.',
    closingAction: 'Einführung lesen',
  },
  fr: {
    eyebrow: 'TIDAS · TianGong Data System',
    title: 'Enregistrer, vérifier et échanger les données d’ACV selon des règles communes',
    description:
      'TIDAS définit comment les processus, flux, unités, sources et leurs références sont enregistrés dans une structure de données commune. Les équipes et logiciels peuvent ainsi enregistrer, vérifier, convertir et échanger plus facilement les données d’ACV. TIDAS ne remplace pas le jugement professionnel sur la frontière du système, l’allocation, la qualité des données ou la revue.',
    primary: 'Qu’est-ce que TIDAS ?',
    secondary: 'Voir l’organisation des données',
    systemLabel: 'TIDAS relie les exigences du travail d’ACV, les règles de saisie et les données de référence ; les outils vérifient la structure des fichiers et les références.',
    systemTitle: 'Ce que contient TIDAS',
    layers: [
      { code: 'ACV', title: 'Exigences du travail d’ACV', description: 'Pourquoi les données sont créées, où elles s’appliquent et quelle qualité ou revue est requise' },
      { code: 'STRUCTURE', title: 'Règles de saisie', description: `${schemaInventory.counts.contractSchemas} ensembles de contrôles décrivent les champs, les valeurs et les références` },
      { code: 'RÉFÉRENCE', title: 'Données de référence', description: 'Des classifications, unités et données de base communes facilitent les échanges' },
    ],
    capabilitiesLabel: 'Ce que TIDAS aide à faire',
    capabilities: ['Organiser', 'Vérifier', 'Convertir', 'Échanger'],
    pathsEyebrow: 'Que souhaitez-vous faire ?',
    pathsTitle: 'Commencer par votre tâche actuelle',
    pathsDescription: 'Choisissez la tâche la plus proche. Le glossaire explique les termes d’ACV moins familiers.',
    paths: [
      { title: 'Découvrir TIDAS', description: 'Comprenez le problème traité par TIDAS et le lien entre méthodes, outils et données.', slug: 'intro', label: 'DÉBUT' },
      { title: 'Comprendre l’organisation des données', description: 'Voyez comment processus, flux, unités, sources et références sont enregistrés de façon cohérente.', slug: 'core-modules', label: 'STRUCTURE' },
      { title: 'Vérifier ou convertir des données', description: 'Vérifiez la structure et les références, ou convertissez entre TIDAS et eILCD.', slug: 'tool', label: 'OUTILS' },
      { title: 'Consulter les termes et sigles', description: 'Trouvez des explications simples pour ACV, ICV, ACVI, unité fonctionnelle et frontière du système.', slug: 'glossary', label: 'TERMES' },
    ],
    orientationEyebrow: 'Pourquoi utiliser TIDAS',
    orientationTitle: 'Un système de données ouvert pour les praticiens de l’ACV, les équipes de bases de données et les développeurs',
    orientationDescription: `Les inventaires du cycle de vie (ICV) sont souvent conservés dans des tableurs hétérogènes ou des exports propres à un seul logiciel, ce qui complique la vérification et la réutilisation des procédés, flux, unités et sources. TIDAS exprime les concepts courants d’ILCD dans des structures JSON ouvertes couvrant ${schemaInventory.counts.datasetObjects} types d’objets de jeu de données, ${schemaInventory.counts.classificationVocabularies} vocabulaires de classification et ${schemaInventory.counts.sharedTypes} fichier de types partagés (${schemaInventory.counts.contractSchemas} fichiers publics de validation au total), accompagnés d’outils ouverts et de données de référence.`,
    audienceTitle: 'À qui s’adresse TIDAS',
    audiences: [
      {
        role: 'Praticiens ACV & équipes de bases de données',
        title: 'Structurer procédés et inventaires de manière homogène',
        description: 'Consignez procédés, flux de produits et flux élémentaires, groupes d’unités, sources et contacts avec des champs et identifiants communs tout en préservant géographie, période et provenance.',
      },
      {
        role: 'Développeurs logiciels & plateformes',
        title: 'S’appuyer sur des schémas ouverts et des SDK typés',
        description: 'Utilisez les schémas JSON publics et les paquets SDK typés pour valider les entrées, alimenter des formulaires et relier des bases existantes sans réécrire un parseur par outil d’ACV.',
      },
      {
        role: 'Responsables qualité & relecteurs',
        title: 'Automatiser le contrôle structurel avant la revue critique',
        description: 'Détectez en ligne de commande les champs manquants, références rompues et écarts de format — et convertissez entre TIDAS et eILCD au besoin — tout en laissant frontières, allocation et qualité des données au jugement d’experts.',
      },
    ],
    workflowsTitle: 'Points d’entrée selon votre étape de travail',
    workflowsDescription: 'Accédez directement aux schémas de spécification, aux SDK typés, à l’outil en ligne de commande ou aux relations entre données.',
    workflows: [
      {
        code: 'SPÉCIFICATION & SCHÉMAS',
        title: 'Explorer les schémas JSON et les versions publiées',
        description: `Consultez les ${schemaInventory.counts.datasetObjects} types d’objets de jeu de données, les ${schemaInventory.counts.classificationVocabularies} vocabulaires de classification et les types partagés, ou téléchargez l’archive figée ${versionedSpecVersion}.`,
        href: '/fr/docs/core-modules/schema/tidas-schema-intro/',
        label: 'Voir les schémas',
      },
      {
        code: 'SDK TYPÉS',
        title: 'Développer avec les SDK TIDAS générés',
        description: 'Consultez le dépôt open source tidas-sdks pour obtenir les paquets typés issus de la spécification TIDAS, en complément des guides d’intégration.',
        href: 'https://github.com/tiangong-lca/tidas-sdks',
        label: 'Ouvrir le dépôt GitHub',
      },
      {
        code: 'OUTIL CLI',
        title: 'Valider, convertir et empaqueter avec tidas CLI',
        description: 'Utilisez le binaire multiplateforme et ses sous-commandes unifiées (validate, convert, import, export) pour contrôler vos paquets hors ligne et échanger en eILCD.',
        href: '/fr/docs/tool/tidas-tool-intro/',
        label: 'Lire la doc CLI',
      },
      {
        code: 'DONNÉES & LIENS',
        title: 'Comprendre les liens entre modèles, procédés et flux',
        description: 'Découvrez comment un procédé référence les flux, propriétés de flux, groupes d’unités et sources, et comment les paquets de référence alignent noms et identifiants.',
        href: '/fr/docs/core-modules/data-relationships/',
        label: 'Voir les relations',
      },
    ],
    exampleTitle: 'Flux minimal : comment fonctionne un paquet TIDAS',
    exampleDescription: 'À partir d’un seul jeu de données de procédé, quatre étapes suffisent pour constituer un paquet vérifiable et échangeable.',
    exampleSteps: [
      {
        step: '01',
        title: 'Rédiger un jeu de données de procédé',
        description: 'Décrivez les intrants et extrants (échanges), le périmètre géographique et temporel, la technologie et les sources bibliographiques.',
      },
      {
        step: '02',
        title: 'Joindre les fichiers référencés',
        description: 'Ajoutez les flux, propriétés de flux, groupes d’unités, contacts et sources cités par le procédé afin que identifiants, versions et classifications concordent.',
      },
      {
        step: '03',
        title: 'Exécuter les contrôles de structure et de liens',
        description: 'Lancez tidas validate --schema-only pour vérifier les champs, puis tidas validate pour contrôler les références croisées, et tidas convert pour produire du eILCD si nécessaire.',
      },
      {
        step: '04',
        title: 'Consigner séparément qualité et revue',
        description: 'Distinguez validation structurelle, complétude documentaire, qualité des données et revue critique indépendante : les outils vérifient la structure, jamais la validité méthodologique.',
      },
    ],
    relatedEyebrow: 'Écosystème TianGong',
    relatedTitle: 'Trouver des données, des guides et des références',
    relatedDescription: 'Explorez les données publiques, la base de connaissances méthodologique, la documentation de la plateforme, les règles de catégorie de produit ou le nœud ILCD.',
    related: [
      { label: 'Trouver des données', title: 'Catalogue de données TianGong LCA', description: 'Parcourir les fiches publiques de procédés et de flux sur le portail TianGong LCA et vérifier leur périmètre et leur licence.', url: 'https://www.tiangong.earth/fr/lca-database' },
      { label: 'Base de connaissances', title: 'Base de connaissances TianGong LCA (anglais)', description: 'Consulter les chapitres de référence sur la méthodologie ACV, les frontières du système et les bases de données d’arrière-plan.', url: 'https://prism.tiangong.earth/en/' },
      { label: 'Documentation', title: 'Documentation TianGong LCA', description: 'Guides de la plateforme, de modélisation, API, CLI, MCP et déploiement.', url: 'https://docs.tiangong.earth/fr/' },
      { label: 'Règles', title: 'TianGong PCR (anglais)', description: 'Règles de catégorie de produit précisant périmètre, flux de référence et exigences de collecte.', url: 'https://pcr.tiangong.earth/en/' },
      { label: 'Diffusion', title: 'TianGong Life Cycle Data Network', description: 'Consulter les jeux de données du nœud ILCD public, les versions disponibles et les conditions d’accès.', url: 'https://lcdn.tiangong.earth/' },
    ],
    closingTitle: 'Vous débutez ? Comprendre TIDAS en deux minutes',
    closingDescription: 'Voyez ce que TIDAS peut organiser et échanger, et quelles décisions d’ACV exigent toujours un jugement professionnel.',
    closingAction: 'Lire l’introduction',
  },
};

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DocsHome({ lang }: { lang: string }) {
  const language: Language = lang in copy ? (lang as Language) : 'en';
  const content = copy[language];
  const siteJsonLd = websiteJsonLd(language);

  return (
    <HomeLayout {...baseOptions(language)}>
      <div className="atlas-home">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteJsonLd) }}
        />

        <section className="atlas-hero">
          <div className="atlas-shell atlas-hero-grid">
            <div className="atlas-hero-copy">
              <p className="atlas-eyebrow">{content.eyebrow}</p>
              <h1 className={content.titleParts ? 'tidas-controlled-title' : undefined} data-controlled-title>
                {content.titleParts
                  ? content.titleParts.map((line) => (
                      <span className="block" data-controlled-title-line key={line}>{line}</span>
                    ))
                  : content.title}
              </h1>
              <p className="atlas-lede">{content.description}</p>
              <div className="atlas-actions">
                <Link className={`${buttonVariants({ variant: 'primary' })} atlas-action`} data-primary-action href={`/${language}/docs/intro/`}>
                  {content.primary}
                  <Arrow />
                </Link>
                <Link className={`${buttonVariants({ variant: 'outline' })} atlas-action`} href={`/${language}/docs/core-modules/schema/schema-content/json-schema-flows/`}>
                  {content.secondary}
                </Link>
              </div>
            </div>

            <aside
              aria-label={content.systemLabel}
              className="tidas-system-map"
              data-hero-signature="tidas-system-map"
            >
              <header className="tidas-system-header">
                <strong>TIDAS</strong>
                <span>{content.systemTitle}</span>
              </header>
              <div className="tidas-system-layers">
                {content.layers.map((layer) => (
                  <div className="tidas-system-layer" key={layer.code}>
                    <code>{layer.code}</code>
                    <div>
                      <strong>{layer.title}</strong>
                      <p>{layer.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <footer aria-label={content.capabilitiesLabel} className="tidas-system-capabilities">
                {content.capabilities.map((capability) => <span key={capability}>{capability}</span>)}
              </footer>
            </aside>
          </div>
        </section>

        <section className="atlas-paths">
          <div className="atlas-shell">
            <div className="atlas-section-heading">
              <p className="atlas-eyebrow">{content.pathsEyebrow}</p>
              <h2>{content.pathsTitle}</h2>
              <p>{content.pathsDescription}</p>
            </div>
            <Cards className="grid-cols-2 gap-3 max-[40rem]:grid-cols-1">
              {content.paths.map((path) => (
                <Card
                  className="grid min-h-52 content-start gap-2.5 rounded-[2px] border-fd-border bg-fd-card p-5 text-inherit transition-colors duration-100 hover:border-fd-primary hover:bg-fd-accent max-[40rem]:min-h-48 [&>div:last-child]:self-end [&_h3]:m-0 [&_h3]:text-lg [&_h3]:leading-[1.35] [&_h3]:font-semibold [&_h3]:tracking-[-0.02em] [&_p]:m-0! [&_p]:text-sm [&_p]:leading-[1.6] [&_p]:text-fd-muted-foreground"
                  description={path.description}
                  href={`/${language}/docs/${path.slug}/`}
                  key={path.slug}
                  title={path.title}
                >
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-fd-primary">
                    {path.label}
                    <Arrow />
                  </span>
                </Card>
              ))}
            </Cards>
          </div>
        </section>

        <section className="atlas-paths atlas-orientation">
          <div className="atlas-shell atlas-orientation-stack">
            <div className="atlas-section-heading">
              <p className="atlas-eyebrow">{content.orientationEyebrow}</p>
              <h2>{content.orientationTitle}</h2>
              <p>{content.orientationDescription}</p>
            </div>

            <div className="atlas-orientation-block">
              <h3 className="atlas-subheading">{content.audienceTitle}</h3>
              <div className="atlas-audience-grid">
                {content.audiences.map((item) => (
                  <article className="atlas-audience-card" key={item.role}>
                    <p className="atlas-eyebrow">{item.role}</p>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="atlas-orientation-block">
              <div className="atlas-subhead-copy">
                <h3 className="atlas-subheading">{content.workflowsTitle}</h3>
                <p>{content.workflowsDescription}</p>
              </div>
              <Cards className="grid-cols-2 gap-3 max-[40rem]:grid-cols-1">
                {content.workflows.map((workflow) => (
                  <Card
                    className="grid min-h-44 content-start gap-2.5 rounded-[2px] border-fd-border bg-fd-card p-5 text-inherit transition-colors duration-100 hover:border-fd-primary hover:bg-fd-accent max-[40rem]:min-h-40 [&>div:last-child]:self-end [&_h3]:m-0 [&_h3]:text-lg [&_h3]:leading-[1.35] [&_h3]:font-semibold [&_h3]:tracking-[-0.02em] [&_p]:m-0! [&_p]:text-sm [&_p]:leading-[1.6] [&_p]:text-fd-muted-foreground"
                    description={workflow.description}
                    href={workflow.href}
                    key={workflow.href}
                    title={workflow.title}
                  >
                    <span className="inline-flex items-center justify-between gap-3 text-xs font-medium text-fd-primary">
                      <span>{workflow.code}</span>
                      <span className="inline-flex items-center gap-1.5">
                        {workflow.label}
                        <Arrow />
                      </span>
                    </span>
                  </Card>
                ))}
              </Cards>
            </div>

            <div className="atlas-example-panel">
              <div className="atlas-subhead-copy">
                <h3 className="atlas-subheading">{content.exampleTitle}</h3>
                <p>{content.exampleDescription}</p>
              </div>
              <ol className="atlas-example-steps">
                {content.exampleSteps.map((item) => (
                  <li className="atlas-example-step" key={item.step}>
                    <code>{item.step}</code>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="atlas-paths">
          <div className="atlas-shell">
            <div className="atlas-section-heading">
              <p className="atlas-eyebrow">{content.relatedEyebrow}</p>
              <h2>{content.relatedTitle}</h2>
              <p>{content.relatedDescription}</p>
            </div>
            <Cards className="grid-cols-3 gap-3 max-[52rem]:grid-cols-2 max-[40rem]:grid-cols-1">
              {content.related.map((item) => (
                <Card
                  className="grid min-h-40 content-start gap-2.5 rounded-[2px] border-fd-border bg-fd-card p-5 text-inherit transition-colors duration-100 hover:border-fd-primary hover:bg-fd-accent max-[40rem]:min-h-36 [&>div:last-child]:self-end [&_h3]:m-0 [&_h3]:text-lg [&_h3]:leading-[1.35] [&_h3]:font-semibold [&_h3]:tracking-[-0.02em] [&_p]:m-0! [&_p]:text-sm [&_p]:leading-[1.6] [&_p]:text-fd-muted-foreground"
                  description={item.description}
                  href={item.url}
                  key={item.url}
                  title={item.title}
                >
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-fd-primary">
                    {item.label}
                    <Arrow />
                  </span>
                </Card>
              ))}
            </Cards>
          </div>
        </section>

        <section className="atlas-closing">
          <div className="atlas-shell atlas-closing-card">
            <div>
              <h2>{content.closingTitle}</h2>
              <p>{content.closingDescription}</p>
            </div>
            <Link className={`${buttonVariants({ variant: 'primary' })} atlas-action`} data-primary-action href={`/${language}/docs/intro/`}>
              {content.closingAction}
              <Arrow />
            </Link>
          </div>
        </section>
      </div>
    </HomeLayout>
  );
}
