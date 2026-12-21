# Graph Report - Zarvan  (2026-12-21)

## Corpus Check
- 172 files · ~68,630 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .toml 1)

## Summary
- 1226 nodes · 2682 edges · 64 communities (47 shown, 17 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 97 edges (avg confidence: 0.85)
- Token cost: 57,826 input · 0 output

## Graph Freshness
- Built from commit: `7da59192`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- meta
- cms.ts
- Sidebar and Sheet UI
- Menus, Cards and Tables UI
- Publishing Studio and Articles
- dependencies
- Linting and Test Setup
- Platform and Project Docs
- ProcessScene
- Data Intelligence Hero
- class-variance-authority
- Dialogs, Buttons and Calendar
- TypeScript Compiler Config
- Server Entry and Error Capture
- Build and Content Scripts
- Pumpjack Animation
- shadcn Component Config
- Command Palette UI
- Form and Label UI
- investmentScene.js
- lucide-react
- fields.ts
- OilGasAnimation.tsx
- Vite Build Toolchain
- Chart UI
- npm Scripts
- Drawer UI
- Navigation Menu UI
- steps
- Lovable Error Reporting
- Toast Notifications
- Dependency Overrides
- select.tsx
- SidebarContextProps
- @radix-ui/react-checkbox
- @radix-ui/react-hover-card
- t
- engine.ts
- EngineeringEngine
- react
- package.json
- Shell.tsx
- carousel.tsx
- projects.tsx
- materials.ts
- home-content.ts
- LiteEngine
- @radix-ui/react-collapsible
- Graphify Tooling Note
- @radix-ui/react-navigation-menu
- EngineeringExplorer.tsx
- date-fns@^4.1.0
- services/$slug.tsx
- @radix-ui/react-slider
- @radix-ui/react-switch
- InvestmentWorkflow.tsx
- react-resizable-panels
- zod@^4.6.7
- @radix-ui/react-aspect-ratio
- embla-carousel-react
- @radix-ui/react-tabs
- react-dom
- react-hook-form

## God Nodes (most connected - your core abstractions)
1. `cn()` - 220 edges
2. `react` - 67 edges
3. `t()` - 39 edges
4. `EngineeringEngine` - 34 edges
5. `@tanstack/react-router` - 34 edges
6. `LiteEngine` - 29 edges
7. `buildOilfield()` - 28 edges
8. `cms()` - 25 edges
9. `meta()` - 23 edges
10. `buildInvestmentScene()` - 23 edges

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

## Communities (64 total, 17 thin omitted)

### Community 0 - "meta"
Cohesion: 0.12
Nodes (25): ProjectLifecycle(), PageHero(), about, company, contact, meta(), About(), Route (+17 more)

### Community 1 - "cms.ts"
Cohesion: 0.05
Nodes (54): Graphify knowledge graph, Keeping the graph current, One-time setup on a new machine, Removing Graphify, Using the graph in future Claude Code sessions, What is in the repository, files, localCms() (+46 more)

### Community 2 - "Sidebar and Sheet UI"
Cohesion: 0.06
Nodes (39): Input, Separator, SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay (+31 more)

### Community 3 - "Menus, Cards and Tables UI"
Cohesion: 0.07
Nodes (44): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, ContextMenuCheckboxItem, ContextMenuContent (+36 more)

### Community 4 - "Publishing Studio and Articles"
Cohesion: 0.08
Nodes (30): @tanstack/react-query@^5.101.1, @tanstack/react-query, ArticleView(), api(), ArticleDoc, ArticleRecord, ArticleRevision, ArticleSnapshot (+22 more)

### Community 5 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, cmdk@^1.1.1, input-otp@^1.4.2, lucide-react@^0.575.0, @radix-ui/react-alert-dialog@^1.1.15, @radix-ui/react-context-menu@^2.2.16, @radix-ui/react-dropdown-menu@^2.1.16, @radix-ui/react-menubar@^1.1.16 (+31 more)

### Community 6 - "Linting and Test Setup"
Cohesion: 0.06
Nodes (37): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0 (+29 more)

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

### Community 15 - "Pumpjack Animation"
Cohesion: 0.16
Nodes (10): advanceFluid(), C, deg(), initial, P, prefersReduced(), Pumpjack(), PumpjackProps (+2 more)

### Community 16 - "shadcn Component Config"
Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 17 - "Command Palette UI"
Cohesion: 0.14
Nodes (15): Command, CommandDialog(), CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator (+7 more)

### Community 18 - "Form and Label UI"
Cohesion: 0.18
Nodes (14): @radix-ui/react-label@^2.1.8, @radix-ui/react-label, FormControl, FormDescription, FormFieldContext, FormFieldContextValue, FormItem, FormItemContext (+6 more)

### Community 19 - "investmentScene.js"
Cohesion: 0.18
Nodes (34): arrow(), base(), box(), buildInvestmentScene(), C, circle(), cleanLabel(), cyl() (+26 more)

### Community 20 - "lucide-react"
Cohesion: 0.11
Nodes (15): lucide-react, Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator() (+7 more)

### Community 21 - "fields.ts"
Cohesion: 0.09
Nodes (44): beamPump(), update(), building(), column(), drillingRig(), update(), fence(), flareFlame() (+36 more)

### Community 22 - "OilGasAnimation.tsx"
Cohesion: 0.14
Nodes (10): clock(), loadArtwork(), media(), OilGasAnimation(), Stage, stageAt(), STAGES, mount() (+2 more)

### Community 23 - "Vite Build Toolchain"
Cohesion: 0.15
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

### Community 32 - "select.tsx"
Cohesion: 0.32
Nodes (7): SelectContent, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger

### Community 36 - "t"
Cohesion: 0.25
Nodes (13): CredibilityStrip(), HomeSections(), HowWeWork(), PhotoSlot(), Lifecycle(), SectorsSection(), ServiceDiagram(), ServicesSection() (+5 more)

### Community 37 - "engine.ts"
Cohesion: 0.10
Nodes (20): three, disposeObject(), HAZE, Pin, smooth(), tmp, tmp2, createGroundedSky() (+12 more)

### Community 38 - "EngineeringEngine"
Cohesion: 0.15
Nodes (3): clamp01(), EngineeringEngine, loop()

### Community 39 - "react"
Cohesion: 0.08
Nodes (20): react, AccordionContent, AccordionItem, AccordionTrigger, Avatar, AvatarFallback, AvatarImage, HoverCardContent (+12 more)

### Community 40 - "package.json"
Cohesion: 0.07
Nodes (26): clsx@^2.1.1, @hookform/resolvers@^5.2.2, @radix-ui/react-accordion@^1.2.12, @radix-ui/react-avatar@^1.1.11, @radix-ui/react-dialog@^1.1.15, @radix-ui/react-scroll-area@^1.2.10, @radix-ui/react-slot@^1.2.4, @radix-ui/react-toggle-group@^1.1.11 (+18 more)

### Community 41 - "Shell.tsx"
Cohesion: 0.14
Nodes (18): Breadcrumbs(), ClientSeo(), LanguageSwitcher(), MotionGuard(), Footer(), Header(), links, Logo() (+10 more)

### Community 42 - "carousel.tsx"
Cohesion: 0.17
Nodes (13): Carousel, CarouselApi, CarouselContent, CarouselContext, CarouselContextProps, CarouselItem, CarouselNext, CarouselOptions (+5 more)

### Community 43 - "projects.tsx"
Cohesion: 0.15
Nodes (14): labels, STAGES, SectorExplorer(), Insight, insights, Project, projects, Sector (+6 more)

### Community 44 - "materials.ts"
Cohesion: 0.11
Nodes (24): EngineOptions, addBeds(), BEDS, clamp01(), simple(), Pin, smooth(), SOIL (+16 more)

### Community 45 - "home-content.ts"
Cohesion: 0.31
Nodes (4): homeSectors, homeServices, workSteps, Service

### Community 46 - "LiteEngine"
Cohesion: 0.15
Nodes (5): disposeObject(), LiteEngine, loop(), toFloat(), EngineeringSceneDef

### Community 50 - "EngineeringExplorer.tsx"
Cohesion: 0.15
Nodes (12): EngineeringExplorer(), reset(), toggleExplore(), EngineeringExplorerProps, media(), Status, conceptualNotice, engineeringScenes (+4 more)

### Community 52 - "services/$slug.tsx"
Cohesion: 0.20
Nodes (12): ConceptIllustration(), Illustration, HomeServiceDetail(), serviceDetails, EngineeringExplorer, MiningMinerals(), OPEN_PIT, Route (+4 more)

### Community 55 - "InvestmentWorkflow.tsx"
Cohesion: 0.12
Nodes (16): @testing-library/react@^16.0.0, vitest@^4.1.12, @tanstack/react-router, @testing-library/react, vitest, FULL, InvestmentWorkflow(), Stage (+8 more)

## Knowledge Gaps
- **10 isolated node(s):** `graphify Knowledge Graph Tooling Instructions`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `Site Content in src/lib/site.ts`, `Google Fonts (Fraunces, Inter, JetBrains Mono)`, `Eight-hour Server-side Sessions (hashed token, HttpOnly SameSite=Strict cookies)` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 298 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `meta`, `Sidebar and Sheet UI`, `Menus, Cards and Tables UI`, `Publishing Studio and Articles`, `dependencies`, `ProcessScene`, `Data Intelligence Hero`, `class-variance-authority`, `Dialogs, Buttons and Calendar`, `Pumpjack Animation`, `Command Palette UI`, `Form and Label UI`, `lucide-react`, `OilGasAnimation.tsx`, `Chart UI`, `Drawer UI`, `Navigation Menu UI`, `select.tsx`, `t`, `package.json`, `Shell.tsx`, `carousel.tsx`, `projects.tsx`, `home-content.ts`, `EngineeringExplorer.tsx`, `services/$slug.tsx`, `InvestmentWorkflow.tsx`?**
  _High betweenness centrality (0.322) - this node is a cross-community bridge._
- **What connects `graphify Knowledge Graph Tooling Instructions`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `Site Content in src/lib/site.ts` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `meta` be split into smaller, more focused modules?**
  _Cohesion score 0.12043010752688173 - nodes in this community are weakly interconnected._
- **Why does `three` connect `engine.ts` to `dependencies`, `ProcessScene`, `Data Intelligence Hero`, `Build and Content Scripts`, `fields.ts`, `package.json`, `materials.ts`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Should `cms.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.053776079929473995 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `InvestmentWorkflow.tsx` to `cms.ts`, `Publishing Studio and Articles`, `Data Intelligence Hero`, `Pumpjack Animation`, `OilGasAnimation.tsx`, `Vite Build Toolchain`, `package.json`, `home-content.ts`, `EngineeringExplorer.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `Sidebar and Sheet UI` be split into smaller, more focused modules?**
  _Cohesion score 0.060408163265306125 - nodes in this community are weakly interconnected._