# Graph Report - Zarvan  (2026-12-22)

## Corpus Check
- 194 files · ~105,013 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .csv 2, (none) 1, .toml 1)

## Summary
- 1412 nodes · 2958 edges · 81 communities (60 shown, 21 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 102 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `72577a38`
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
- mountRegister
- register-import.mjs
- searchText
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
- ProcessShowcase.tsx
- Graphify Tooling Note
- carousel.tsx
- EngineeringExplorer.tsx
- lucide-react
- register.ts
- home-content.ts
- EngineOptions
- OilGasAnimation.tsx
- matches
- engineData.ts
- register.test.ts
- overview
- date-fns@^4.1.0
- @radix-ui/react-aspect-ratio
- Mining and petroleum contract register: data
- extract-ui-copy.mjs
- norm
- merge
- @radix-ui/react-dialog
- GEOMETRY_SOURCE.md
- input-otp
- @radix-ui/react-hover-card
- breadcrumb.tsx
- @radix-ui/react-menubar
- @radix-ui/react-scroll-area
- @radix-ui/react-separator
- register-env.d.ts
- @radix-ui/react-slider
- @radix-ui/react-tabs
- react-dom
- react-hook-form
- tailwind-merge

## God Nodes (most connected - your core abstractions)
1. `cn()` - 220 edges
2. `react` - 68 edges
3. `t()` - 39 edges
4. `@tanstack/react-router` - 38 edges
5. `EngineeringEngine` - 34 edges
6. `mountRegister()` - 29 edges
7. `LiteEngine` - 29 edges
8. `buildOilfield()` - 28 edges
9. `meta()` - 25 edges
10. `cms()` - 25 edges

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

## Communities (81 total, 21 thin omitted)

### Community 0 - "meta"
Cohesion: 0.13
Nodes (22): ProjectLifecycle(), PageHero(), about, company, contact, meta(), About(), Route (+14 more)

### Community 1 - "cms.ts"
Cohesion: 0.06
Nodes (54): Graphify knowledge graph, Keeping the graph current, One-time setup on a new machine, Removing Graphify, Using the graph in future Claude Code sessions, What is in the repository, vitest, localCms() (+46 more)

### Community 2 - "Sidebar and Sheet UI"
Cohesion: 0.05
Nodes (40): Input, Separator, SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay (+32 more)

### Community 3 - "Menus, Cards and Tables UI"
Cohesion: 0.08
Nodes (43): Avatar, AvatarFallback, AvatarImage, Card, CardContent, CardDescription, CardFooter, CardHeader (+35 more)

### Community 4 - "Publishing Studio and Articles"
Cohesion: 0.07
Nodes (33): @tanstack/react-query@^5.101.1, @tanstack/react-query, ArticleView(), api(), ArticleDoc, ArticleRecord, ArticleRevision, ArticleSnapshot (+25 more)

### Community 5 - "package.json"
Cohesion: 0.07
Nodes (26): @radix-ui/react-accordion@^1.2.12, @radix-ui/react-avatar@^1.1.11, @radix-ui/react-popover@^1.1.15, @radix-ui/react-progress@^1.1.8, @radix-ui/react-radio-group@^1.3.8, @radix-ui/react-select@^2.2.6, react-day-picker@^9.14.0, react-resizable-panels@^4.6.5 (+18 more)

### Community 6 - "Linting and Test Setup"
Cohesion: 0.06
Nodes (36): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0 (+28 more)

### Community 7 - "Platform and Project Docs"
Cohesion: 0.07
Nodes (26): Lovable Native Connectors, Lovable Project Integration, Shell.tsx Header/Footer wrapping <Outlet /> in __root, Site Content in src/lib/site.ts, Google Fonts (Fraunces, Inter, JetBrains Mono), index.html App Entry (#root, /src/main.tsx), Admin Username/Password Auth (PBKDF2-SHA-256), Cloudflare Worker API with R2 BUCKET binding (+18 more)

### Community 8 - "ProcessScene"
Cohesion: 0.15
Nodes (3): ProcessScene, loop(), toFloat()

### Community 9 - "Data Intelligence Hero"
Cohesion: 0.13
Nodes (13): DataIntelligenceHero(), EarthSection, SceneBoundary, StaticEarth(), EarthProps, EarthSection(), Strata(), boundary() (+5 more)

### Community 10 - "class-variance-authority"
Cohesion: 0.15
Nodes (14): class-variance-authority@^0.7.1, class-variance-authority, Alert, AlertDescription, AlertTitle, alertVariants, Badge(), BadgeProps (+6 more)

### Community 11 - "Dialogs, Buttons and Calendar"
Cohesion: 0.13
Nodes (21): AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter(), AlertDialogHeader(), AlertDialogOverlay, AlertDialogTitle (+13 more)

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
Cohesion: 0.14
Nodes (15): Command, CommandDialog(), CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator (+7 more)

### Community 18 - "Form and Label UI"
Cohesion: 0.19
Nodes (13): @radix-ui/react-label, FormControl, FormDescription, FormFieldContext, FormFieldContextValue, FormItem, FormItemContext, FormItemContextValue (+5 more)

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
Cohesion: 0.14
Nodes (12): @tanstack/react-router, FULL, InvestmentWorkflow(), Stage, STAGES, ServiceSketch(), SKETCHES, Route (+4 more)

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

### Community 33 - "mountRegister"
Cohesion: 0.13
Nodes (22): mountRegister(), all(), blocks(), closeC(), comp(), csv(), download(), facets() (+14 more)

### Community 34 - "register-import.mjs"
Cohesion: 0.05
Nodes (26): apply, args, BASIS, COLUMNS, commodityBy, commodityData, companies, companyData (+18 more)

### Community 35 - "searchText"
Cohesion: 0.36
Nodes (8): toEngineRecord(), commodityName(), companyName(), contractors(), filterLabel(), index, provinceName(), searchText()

### Community 36 - "t"
Cohesion: 0.23
Nodes (14): CredibilityStrip(), homeSectors, HomeSections(), HowWeWork(), PhotoSlot(), Lifecycle(), SectorsSection(), ServiceDiagram() (+6 more)

### Community 37 - "engine.ts"
Cohesion: 0.10
Nodes (20): three, disposeObject(), HAZE, Pin, smooth(), tmp, tmp2, createGroundedSky() (+12 more)

### Community 38 - "EngineeringEngine"
Cohesion: 0.15
Nodes (3): clamp01(), EngineeringEngine, loop()

### Community 39 - "react"
Cohesion: 0.11
Nodes (15): react, Checkbox, HoverCardContent, PopoverContent, Progress, RadioGroup, RadioGroupItem, ScrollArea (+7 more)

### Community 40 - "dependencies"
Cohesion: 0.05
Nodes (37): dependencies, clsx@^2.1.1, cmdk@^1.1.1, @hookform/resolvers@^5.2.2, @radix-ui/react-alert-dialog@^1.1.15, @radix-ui/react-checkbox@^1.3.3, @radix-ui/react-collapsible@^1.1.12, @radix-ui/react-context-menu@^2.2.16 (+29 more)

### Community 41 - "Shell.tsx"
Cohesion: 0.11
Nodes (22): Breadcrumbs(), ClientSeo(), LanguageSwitcher(), MotionGuard(), NavigationEffects(), Footer(), Header(), intelligence (+14 more)

### Community 42 - "mining-petroleum-contracts.tsx"
Cohesion: 0.15
Nodes (14): engineData(), DISCLAIMER, METHOD_NOTE, registerMarkup(), formatDate(), isSample, REGISTER_PATH, RegisterSearch (+6 more)

### Community 43 - "site.ts"
Cohesion: 0.15
Nodes (14): labels, STAGES, SectorExplorer(), Insight, insights, Project, projects, Sector (+6 more)

### Community 44 - "liteEngine.ts"
Cohesion: 0.11
Nodes (24): EngineOptions, addBeds(), BEDS, clamp01(), simple(), Pin, smooth(), SOIL (+16 more)

### Community 45 - "services/$slug.tsx"
Cohesion: 0.18
Nodes (13): ConceptIllustration(), Illustration, HomeServiceDetail(), serviceDetails, EngineeringExplorer, MiningMinerals(), OPEN_PIT, Route (+5 more)

### Community 46 - "LiteEngine"
Cohesion: 0.15
Nodes (5): disposeObject(), LiteEngine, loop(), toFloat(), EngineeringSceneDef

### Community 47 - "ProcessShowcase.tsx"
Cohesion: 0.12
Nodes (11): @testing-library/react@^16.0.0, @testing-library/react, ProcessSceneOptions, ProcessStage, SUN, tmp, media(), ProcessShowcase() (+3 more)

### Community 49 - "carousel.tsx"
Cohesion: 0.17
Nodes (13): Carousel, CarouselApi, CarouselContent, CarouselContext, CarouselContextProps, CarouselItem, CarouselNext, CarouselOptions (+5 more)

### Community 50 - "EngineeringExplorer.tsx"
Cohesion: 0.15
Nodes (12): EngineeringExplorer(), reset(), toggleExplore(), EngineeringExplorerProps, media(), Status, conceptualNotice, engineeringScenes (+4 more)

### Community 51 - "lucide-react"
Cohesion: 0.14
Nodes (11): lucide-react@^0.575.0, lucide-react, AccordionContent, AccordionItem, AccordionTrigger, InputOTP, InputOTPGroup, InputOTPSeparator (+3 more)

### Community 52 - "register.ts"
Cohesion: 0.06
Nodes (21): cell(), Commodity, commodityById, companies, Company, companyById, contractsData, CSV_COLUMNS (+13 more)

### Community 53 - "home-content.ts"
Cohesion: 0.36
Nodes (3): homeServices, workSteps, Service

### Community 55 - "OilGasAnimation.tsx"
Cohesion: 0.14
Nodes (10): clock(), loadArtwork(), media(), OilGasAnimation(), Stage, stageAt(), STAGES, mount() (+2 more)

### Community 56 - "matches"
Cohesion: 0.29
Nodes (6): awardYear(), filterContracts(), groupsOf(), matches(), norm(), statusOf()

### Community 57 - "engineData.ts"
Cohesion: 0.20
Nodes (7): commodities, Contract, contracts, countryOutline, groups, provinces, verificationLabel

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

### Community 70 - "breadcrumb.tsx"
Cohesion: 0.20
Nodes (9): @radix-ui/react-slot@^1.2.4, @radix-ui/react-slot, Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage (+1 more)

## Knowledge Gaps
- **10 isolated node(s):** `graphify Knowledge Graph Tooling Instructions`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `Site Content in src/lib/site.ts`, `Google Fonts (Fraunces, Inter, JetBrains Mono)`, `Eight-hour Server-side Sessions (hashed token, HttpOnly SameSite=Strict cookies)` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 394 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `meta`, `Sidebar and Sheet UI`, `Menus, Cards and Tables UI`, `Publishing Studio and Articles`, `package.json`, `Data Intelligence Hero`, `class-variance-authority`, `Dialogs, Buttons and Calendar`, `Pumpjack.tsx`, `Command Palette UI`, `Form and Label UI`, `menubar.tsx`, `@tanstack/react-router`, `Chart UI`, `Drawer UI`, `Navigation Menu UI`, `t`, `dependencies`, `Shell.tsx`, `mining-petroleum-contracts.tsx`, `site.ts`, `services/$slug.tsx`, `ProcessShowcase.tsx`, `carousel.tsx`, `EngineeringExplorer.tsx`, `lucide-react`, `home-content.ts`, `OilGasAnimation.tsx`, `breadcrumb.tsx`?**
  _High betweenness centrality (0.323) - this node is a cross-community bridge._
- **What connects `graphify Knowledge Graph Tooling Instructions`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `Site Content in src/lib/site.ts` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `meta` be split into smaller, more focused modules?**
  _Cohesion score 0.1339031339031339 - nodes in this community are weakly interconnected._
- **Why does `three` connect `engine.ts` to `package.json`, `Data Intelligence Hero`, `Build and Content Scripts`, `fields.ts`, `dependencies`, `liteEngine.ts`, `ProcessShowcase.tsx`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **Should `cms.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05540499849442939 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `cms.ts` to `Publishing Studio and Articles`, `package.json`, `Linting and Test Setup`, `Data Intelligence Hero`, `Pumpjack.tsx`, `@tanstack/react-router`, `Shell.tsx`, `services/$slug.tsx`, `ProcessShowcase.tsx`, `EngineeringExplorer.tsx`, `home-content.ts`, `OilGasAnimation.tsx`, `register.test.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `Sidebar and Sheet UI` be split into smaller, more focused modules?**
  _Cohesion score 0.05450733752620545 - nodes in this community are weakly interconnected._