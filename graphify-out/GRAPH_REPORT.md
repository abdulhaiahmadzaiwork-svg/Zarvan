# Graph Report - Zarvan  (2026-12-21)

## Corpus Check
- 197 files · ~111,207 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .csv 2, (none) 1, .toml 1)

## Summary
- 1444 nodes · 3162 edges · 76 communities (56 shown, 20 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 107 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cf26f23a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- meta
- cms.ts
- Sidebar and Sheet UI
- Menus, Cards and Tables UI
- Publishing Studio and Articles
- package.json
- Linting and Test Setup
- Platform and Project Docs
- ProcessScene
- Data Intelligence Hero
- class-variance-authority
- Dialogs, Buttons and Calendar
- TypeScript Compiler Config
- Server Entry and Error Capture
- Build and Content Scripts
- Pumpjack.tsx
- shadcn Component Config
- Command Palette UI
- Form and Label UI
- investmentScene.js
- menubar.tsx
- fields.ts
- @tanstack/react-router
- Vite Build Toolchain
- Chart UI
- npm Scripts
- Drawer UI
- Navigation Menu UI
- steps
- Lovable Error Reporting
- Toast Notifications
- Dependency Overrides
- embla-carousel-react
- SidebarContextProps
- register-import.mjs
- ContractPanel.tsx
- t
- engine.ts
- EngineeringEngine
- react
- dependencies
- Shell.tsx
- mining-petroleum-contracts.tsx
- site.ts
- liteEngine.ts
- services/$slug.tsx
- LiteEngine
- @radix-ui/react-collapsible
- Graphify Tooling Note
- cmdk
- EngineeringExplorer.tsx
- @radix-ui/react-avatar
- register.ts
- @radix-ui/react-context-menu
- exports.ts
- OilGasAnimation.tsx
- RegisterMap.tsx
- CommodityTable.tsx
- select.tsx
- react-day-picker
- @react-three/fiber
- @radix-ui/react-aspect-ratio
- Mining and petroleum contract register: data
- extract-ui-copy.mjs
- norm
- merge
- Column
- GEOMETRY_SOURCE.md
- input-otp
- @radix-ui/react-radio-group
- @radix-ui/react-slot
- recharts
- tailwindcss@^4.3.5
- register-env.d.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 220 edges
2. `react` - 73 edges
3. `t()` - 39 edges
4. `@tanstack/react-router` - 39 edges
5. `EngineeringEngine` - 34 edges
6. `RegisterPage()` - 30 edges
7. `LiteEngine` - 29 edges
8. `buildOilfield()` - 28 edges
9. `cms()` - 25 edges
10. `meta()` - 25 edges

## Surprising Connections (you probably didn't know these)
- `Using the graph in future Claude Code sessions` --references--> `cms()`  [INFERRED]
  docs/graphify.md → worker/cms.ts
- `Store` --references--> `ArticleRecord`  [EXTRACTED]
  worker/cms.ts → src/lib/articles.ts
- `send()` --calls--> `cms()`  [EXTRACTED]
  src/test/publishing.test.ts → worker/cms.ts
- `request()` --calls--> `cms()`  [EXTRACTED]
  src/test/publishing.test.ts → worker/cms.ts
- `Shell.tsx Header/Footer wrapping <Outlet /> in __root` --references--> `__root.tsx App Shell (preserve <Outlet />)`  [INFERRED]
  AGENTS.md → src/routes/README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Admin Authentication Flow (owner identity + password + sessions)** — readme_sites_owner_identity, readme_admin_password_auth, readme_server_side_sessions, readme_publishing_studio [EXTRACTED 1.00]
- **Lovable-managed Resources** — agents_lovable_managed_database, agents_lovable_ai_gateway, agents_lovable_connectors, agents_secrets_policy, agents_generated_files_rule [EXTRACTED 1.00]
- **Article Content Pipeline (seed JSON -> Worker -> R2 store)** — readme_json_content_data, readme_cloudflare_worker_api, readme_cms_articles_store, readme_local_file_backed_bucket [INFERRED 0.85]

## Communities (76 total, 20 thin omitted)

### Community 0 - "meta"
Cohesion: 0.12
Nodes (24): ProjectLifecycle(), PageHero(), about, company, contact, meta(), About(), Route (+16 more)

### Community 1 - "cms.ts"
Cohesion: 0.06
Nodes (53): Graphify knowledge graph, Keeping the graph current, One-time setup on a new machine, Removing Graphify, Using the graph in future Claude Code sessions, What is in the repository, localCms(), MemoryBucket (+45 more)

### Community 2 - "Sidebar and Sheet UI"
Cohesion: 0.06
Nodes (39): Input, Separator, SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay (+31 more)

### Community 3 - "Menus, Cards and Tables UI"
Cohesion: 0.08
Nodes (43): Avatar, AvatarFallback, AvatarImage, Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList (+35 more)

### Community 4 - "Publishing Studio and Articles"
Cohesion: 0.08
Nodes (32): @tanstack/react-query@^5.101.1, @tanstack/react-query, ArticleView(), api(), ArticleDoc, ArticleRecord, ArticleRevision, ArticleSnapshot (+24 more)

### Community 5 - "package.json"
Cohesion: 0.07
Nodes (26): @hookform/resolvers@^5.2.2, @radix-ui/react-alert-dialog@^1.1.15, @radix-ui/react-popover@^1.1.15, @radix-ui/react-scroll-area@^1.2.10, @radix-ui/react-separator@^1.1.8, @radix-ui/react-switch@^1.2.6, @radix-ui/react-tabs@^1.1.13, react-resizable-panels@^4.6.5 (+18 more)

### Community 6 - "Linting and Test Setup"
Cohesion: 0.06
Nodes (35): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0 (+27 more)

### Community 7 - "Platform and Project Docs"
Cohesion: 0.07
Nodes (26): Lovable Native Connectors, Lovable Project Integration, Shell.tsx Header/Footer wrapping <Outlet /> in __root, Site Content in src/lib/site.ts, Google Fonts (Fraunces, Inter, JetBrains Mono), index.html App Entry (#root, /src/main.tsx), Admin Username/Password Auth (PBKDF2-SHA-256), Cloudflare Worker API with R2 BUCKET binding (+18 more)

### Community 8 - "ProcessScene"
Cohesion: 0.08
Nodes (12): ProcessScene, loop(), ProcessSceneOptions, ProcessStage, SUN, tmp, toFloat(), media() (+4 more)

### Community 9 - "Data Intelligence Hero"
Cohesion: 0.13
Nodes (13): DataIntelligenceHero(), EarthSection, SceneBoundary, StaticEarth(), EarthProps, EarthSection(), Strata(), boundary() (+5 more)

### Community 10 - "class-variance-authority"
Cohesion: 0.15
Nodes (14): class-variance-authority@^0.7.1, class-variance-authority, Alert, AlertDescription, AlertTitle, alertVariants, Badge(), BadgeProps (+6 more)

### Community 11 - "Dialogs, Buttons and Calendar"
Cohesion: 0.08
Nodes (34): AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter(), AlertDialogHeader(), AlertDialogOverlay, AlertDialogTitle (+26 more)

### Community 12 - "TypeScript Compiler Config"
Cohesion: 0.08
Nodes (24): compilerOptions, allowImportingTsExtensions, exactOptionalPropertyTypes, jsx, lib, module, moduleResolution, noEmit (+16 more)

### Community 13 - "Server Entry and Error Capture"
Cohesion: 0.13
Nodes (16): @tanstack/react-start@1.168.61, @tanstack/react-start, consumeLastCapturedError(), describeError(), describeStatus(), originalConsoleError, safeStringify(), renderErrorPage() (+8 more)

### Community 14 - "Build and Content Scripts"
Cohesion: 0.14
Nodes (14): esbuild@^0.28.2, esbuild, back, base, camera, charcoal, colours, front (+6 more)

### Community 15 - "Pumpjack.tsx"
Cohesion: 0.16
Nodes (10): advanceFluid(), C, deg(), initial, P, prefersReduced(), Pumpjack(), PumpjackProps (+2 more)

### Community 16 - "shadcn Component Config"
Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 17 - "Command Palette UI"
Cohesion: 0.13
Nodes (17): @radix-ui/react-dialog@^1.1.15, @radix-ui/react-dialog, Command, CommandDialog(), CommandEmpty, CommandGroup, CommandInput, CommandItem (+9 more)

### Community 18 - "Form and Label UI"
Cohesion: 0.18
Nodes (14): @radix-ui/react-label@^2.1.8, @radix-ui/react-label, FormControl, FormDescription, FormFieldContext, FormFieldContextValue, FormItem, FormItemContext (+6 more)

### Community 19 - "investmentScene.js"
Cohesion: 0.18
Nodes (34): arrow(), base(), box(), buildInvestmentScene(), C, circle(), cleanLabel(), cyl() (+26 more)

### Community 20 - "menubar.tsx"
Cohesion: 0.12
Nodes (11): Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarLabel, MenubarRadioItem, MenubarSeparator, MenubarShortcut() (+3 more)

### Community 21 - "fields.ts"
Cohesion: 0.09
Nodes (44): beamPump(), update(), building(), column(), drillingRig(), update(), fence(), flareFlame() (+36 more)

### Community 22 - "@tanstack/react-router"
Cohesion: 0.16
Nodes (9): @testing-library/react@^16.0.0, vitest@^4.1.12, @tanstack/react-router, @testing-library/react, vitest, Route, Route, Route (+1 more)

### Community 23 - "Vite Build Toolchain"
Cohesion: 0.18
Nodes (10): @tailwindcss/vite@^4.3.5, @tanstack/router-plugin@1.168.43, vite-tsconfig-paths@^6.0.2, vite@8.1.7, @vitejs/plugin-react@^5.2.0, @tailwindcss/vite, @tanstack/router-plugin, vite (+2 more)

### Community 24 - "Chart UI"
Cohesion: 0.27
Nodes (10): ChartConfig, ChartContainer, ChartContext, ChartContextProps, ChartLegendContent, ChartStyle(), ChartTooltipContent, getPayloadConfigFromPayload() (+2 more)

### Community 25 - "npm Scripts"
Cohesion: 0.22
Nodes (9): scripts, build, build:dev, dev, format, lint, preview, test (+1 more)

### Community 26 - "Drawer UI"
Cohesion: 0.29
Nodes (6): DrawerContent, DrawerDescription, DrawerFooter(), DrawerHeader(), DrawerOverlay, DrawerTitle

### Community 27 - "Navigation Menu UI"
Cohesion: 0.32
Nodes (7): NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle, NavigationMenuViewport

### Community 28 - "steps"
Cohesion: 0.08
Nodes (25): concurrency, cancel-in-progress, group, GRAPHIFY_BACKEND, jobs, update, name, on (+17 more)

### Community 29 - "Lovable Error Reporting"
Cohesion: 0.29
Nodes (5): describeThrown(), LovableErrorOptions, LovableEvents, reportLovableError(), Window

### Community 30 - "Toast Notifications"
Cohesion: 0.40
Nodes (3): sonner@^2.0.7, sonner, ToasterProps

### Community 31 - "Dependency Overrides"
Cohesion: 0.50
Nodes (4): overrides, cross-spawn, rolldown, shell-quote

### Community 34 - "register-import.mjs"
Cohesion: 0.05
Nodes (26): apply, args, BASIS, COLUMNS, commodityBy, commodityData, companies, companyData (+18 more)

### Community 35 - "ContractPanel.tsx"
Cohesion: 0.16
Nodes (27): ContractPanel(), MiniMap(), Section(), val(), PetroleumTable(), COLUMNS, commodityCell(), commodityColour() (+19 more)

### Community 36 - "t"
Cohesion: 0.14
Nodes (17): CredibilityStrip(), homeSectors, homeServices, workSteps, HomeSections(), HowWeWork(), PhotoSlot(), Lifecycle() (+9 more)

### Community 37 - "engine.ts"
Cohesion: 0.10
Nodes (20): three, disposeObject(), HAZE, Pin, smooth(), tmp, tmp2, createGroundedSky() (+12 more)

### Community 38 - "EngineeringEngine"
Cohesion: 0.15
Nodes (3): clamp01(), EngineeringEngine, loop()

### Community 39 - "react"
Cohesion: 0.07
Nodes (25): lucide-react, react, AccordionContent, AccordionItem, AccordionTrigger, Checkbox, HoverCardContent, InputOTP (+17 more)

### Community 40 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, clsx@^2.1.1, date-fns@^4.1.0, lucide-react@^0.575.0, @radix-ui/react-accordion@^1.2.12, @radix-ui/react-checkbox@^1.3.3, @radix-ui/react-dropdown-menu@^2.1.16, @radix-ui/react-hover-card@^1.1.15 (+31 more)

### Community 41 - "Shell.tsx"
Cohesion: 0.13
Nodes (23): Breadcrumbs(), labels, ClientSeo(), LanguageSwitcher(), MotionGuard(), NavigationEffects(), Footer(), Header() (+15 more)

### Community 42 - "mining-petroleum-contracts.tsx"
Cohesion: 0.10
Nodes (25): printView(), DEFAULT_COLUMNS, RegisterTable(), activeCount(), emptyFilters(), FilterKey, filterLabel(), filtersFromSearch() (+17 more)

### Community 43 - "site.ts"
Cohesion: 0.11
Nodes (20): FULL, InvestmentWorkflow(), Stage, STAGES, STAGES, SectorExplorer(), ServiceSketch(), SKETCHES (+12 more)

### Community 44 - "liteEngine.ts"
Cohesion: 0.11
Nodes (24): EngineOptions, addBeds(), BEDS, clamp01(), simple(), Pin, smooth(), SOIL (+16 more)

### Community 45 - "services/$slug.tsx"
Cohesion: 0.20
Nodes (12): ConceptIllustration(), Illustration, HomeServiceDetail(), serviceDetails, EngineeringExplorer, MiningMinerals(), OPEN_PIT, Route (+4 more)

### Community 46 - "LiteEngine"
Cohesion: 0.15
Nodes (5): disposeObject(), LiteEngine, loop(), toFloat(), EngineeringSceneDef

### Community 50 - "EngineeringExplorer.tsx"
Cohesion: 0.15
Nodes (12): EngineeringExplorer(), reset(), toggleExplore(), EngineeringExplorerProps, media(), Status, conceptualNotice, engineeringScenes (+4 more)

### Community 52 - "register.ts"
Cohesion: 0.09
Nodes (19): awardYear(), cell(), Commodity, commodityById, companies, Company, contractsData, filterContracts() (+11 more)

### Community 54 - "exports.ts"
Cohesion: 0.14
Nodes (24): aboutSheet(), describeFilters(), DISCLAIMER, exportRegisterCsv(), exportRegisterXlsx(), exportTable(), METHOD_NOTE, prefix() (+16 more)

### Community 55 - "OilGasAnimation.tsx"
Cohesion: 0.14
Nodes (10): clock(), loadArtwork(), media(), OilGasAnimation(), Stage, stageAt(), STAGES, mount() (+2 more)

### Community 56 - "RegisterMap.tsx"
Cohesion: 0.15
Nodes (12): BASE, bin(), FULL, MapView, RegisterMap(), colour(), move(), toSvg() (+4 more)

### Community 57 - "CommodityTable.tsx"
Cohesion: 0.16
Nodes (8): CommodityTable(), Sort, Matrix(), commodities, Contract, countBy(), groups, provinces

### Community 58 - "select.tsx"
Cohesion: 0.32
Nodes (7): SelectContent, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger

### Community 62 - "Mining and petroleum contract register: data"
Cohesion: 0.33
Nodes (5): Files, Mining and petroleum contract register: data, Publication rules, Sample preview, Updating the register

### Community 63 - "extract-ui-copy.mjs"
Cohesion: 0.40
Nodes (3): typescript@^5.8.3, typescript, files

### Community 64 - "norm"
Cohesion: 0.50
Nodes (4): companyBy, norm(), slug(), stem()

### Community 65 - "merge"
Cohesion: 0.67
Nodes (3): empty(), merge(), merged

## Knowledge Gaps
- **10 isolated node(s):** `graphify Knowledge Graph Tooling Instructions`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `Site Content in src/lib/site.ts`, `Google Fonts (Fraunces, Inter, JetBrains Mono)`, `Eight-hour Server-side Sessions (hashed token, HttpOnly SameSite=Strict cookies)` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 390 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `meta`, `Sidebar and Sheet UI`, `Menus, Cards and Tables UI`, `Publishing Studio and Articles`, `package.json`, `ProcessScene`, `Data Intelligence Hero`, `class-variance-authority`, `Dialogs, Buttons and Calendar`, `Pumpjack.tsx`, `Command Palette UI`, `Form and Label UI`, `menubar.tsx`, `Chart UI`, `Drawer UI`, `Navigation Menu UI`, `ContractPanel.tsx`, `t`, `dependencies`, `Shell.tsx`, `mining-petroleum-contracts.tsx`, `site.ts`, `services/$slug.tsx`, `EngineeringExplorer.tsx`, `OilGasAnimation.tsx`, `RegisterMap.tsx`, `CommodityTable.tsx`, `select.tsx`?**
  _High betweenness centrality (0.367) - this node is a cross-community bridge._
- **What connects `graphify Knowledge Graph Tooling Instructions`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `Site Content in src/lib/site.ts` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `meta` be split into smaller, more focused modules?**
  _Cohesion score 0.1206896551724138 - nodes in this community are weakly interconnected._
- **Why does `three` connect `engine.ts` to `package.json`, `ProcessScene`, `Data Intelligence Hero`, `Build and Content Scripts`, `fields.ts`, `dependencies`, `liteEngine.ts`?**
  _High betweenness centrality (0.122) - this node is a cross-community bridge._
- **Should `cms.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05777345017851347 - nodes in this community are weakly interconnected._
- **Why does `@tanstack/react-router` connect `@tanstack/react-router` to `meta`, `Publishing Studio and Articles`, `package.json`, `ProcessScene`, `Data Intelligence Hero`, `ContractPanel.tsx`, `t`, `dependencies`, `Shell.tsx`, `mining-petroleum-contracts.tsx`, `site.ts`, `services/$slug.tsx`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Should `Sidebar and Sheet UI` be split into smaller, more focused modules?**
  _Cohesion score 0.060408163265306125 - nodes in this community are weakly interconnected._