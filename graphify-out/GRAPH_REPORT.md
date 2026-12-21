# Graph Report - Zarvan  (2026-12-21)

## Corpus Check
- 166 files · ~63,924 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .toml 1)

## Summary
- 1157 nodes · 2530 edges · 72 communities (50 shown, 22 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 97 edges (avg confidence: 0.85)
- Token cost: 57,826 input · 0 output

## Graph Freshness
- Built from commit: `9f52f288`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- meta
- auth.ts
- Sidebar and Sheet UI
- Menus, Cards and Tables UI
- Publishing Studio and Articles
- dependencies
- Linting and Test Setup
- Platform and Project Docs
- ProcessScene
- Data Intelligence Hero
- react
- Dialogs, Buttons and Calendar
- TypeScript Compiler Config
- Server Entry and Error Capture
- Build and Content Scripts
- Pumpjack Animation
- shadcn Component Config
- Command Palette UI
- Form and Label UI
- investmentScene.js
- cms.ts
- fields.ts
- breadcrumb.tsx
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
- menubar.tsx
- @radix-ui/react-aspect-ratio
- t
- engine.ts
- EngineeringEngine
- lucide-react
- package.json
- @tanstack/react-router
- carousel.tsx
- projects.tsx
- materials.ts
- site.ts
- .load
- EngineeringExplorer
- Graphify Tooling Note
- seo.ts
- EngineeringExplorer.tsx
- publishing.test.ts
- local-cms.ts
- clsx
- Graphify knowledge graph
- @hookform/resolvers@^5.2.2
- embla-carousel-react
- @radix-ui/react-menubar
- input-otp
- @radix-ui/react-popover
- @radix-ui/react-accordion
- @radix-ui/react-checkbox
- @radix-ui/react-toggle
- recharts
- tailwind-merge
- zod@^4.6.7
- @radix-ui/react-dropdown-menu
- @radix-ui/react-hover-card
- @radix-ui/react-label
- @radix-ui/react-select
- @radix-ui/react-tabs

## God Nodes (most connected - your core abstractions)
1. `cn()` - 220 edges
2. `react` - 65 edges
3. `t()` - 39 edges
4. `EngineeringEngine` - 34 edges
5. `@tanstack/react-router` - 34 edges
6. `buildOilfield()` - 28 edges
7. `cms()` - 25 edges
8. `buildInvestmentScene()` - 23 edges
9. `meta()` - 23 edges
10. `compilerOptions` - 23 edges

## Surprising Connections (you probably didn't know these)
- `Using the graph in future Claude Code sessions` --references--> `cms()`  [INFERRED]
  docs/graphify.md → worker/cms.ts
- `request()` --calls--> `cms()`  [EXTRACTED]
  src/test/publishing.test.ts → worker/cms.ts
- `Store` --references--> `ArticleRecord`  [EXTRACTED]
  worker/cms.ts → src/lib/articles.ts
- `localCms()` --calls--> `hashPassword()`  [EXTRACTED]
  scripts/local-cms.ts → worker/auth.ts
- `send()` --calls--> `cms()`  [EXTRACTED]
  src/test/publishing.test.ts → worker/cms.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Admin Authentication Flow (owner identity + password + sessions)** — readme_sites_owner_identity, readme_admin_password_auth, readme_server_side_sessions, readme_publishing_studio [EXTRACTED 1.00]
- **Lovable-managed Resources** — agents_lovable_managed_database, agents_lovable_ai_gateway, agents_lovable_connectors, agents_secrets_policy, agents_generated_files_rule [EXTRACTED 1.00]
- **Article Content Pipeline (seed JSON -> Worker -> R2 store)** — readme_json_content_data, readme_cloudflare_worker_api, readme_cms_articles_store, readme_local_file_backed_bucket [INFERRED 0.85]

## Communities (72 total, 22 thin omitted)

### Community 0 - "meta"
Cohesion: 0.13
Nodes (22): SectorExplorer(), PageHero(), company, contact, meta(), sectors, Contact(), Locator() (+14 more)

### Community 1 - "auth.ts"
Cohesion: 0.24
Nodes (18): configured(), cookie(), cookieName(), digest(), encoder, hashPassword(), hex(), isAdmin() (+10 more)

### Community 2 - "Sidebar and Sheet UI"
Cohesion: 0.06
Nodes (39): Input, Separator, SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay (+31 more)

### Community 3 - "Menus, Cards and Tables UI"
Cohesion: 0.08
Nodes (39): Avatar, AvatarFallback, AvatarImage, Card, CardContent, CardDescription, CardFooter, CardHeader (+31 more)

### Community 4 - "Publishing Studio and Articles"
Cohesion: 0.08
Nodes (30): @tanstack/react-query@^5.101.1, @tanstack/react-query, ArticleView(), api(), ArticleDoc, ArticleRecord, ArticleRevision, ArticleSnapshot (+22 more)

### Community 5 - "dependencies"
Cohesion: 0.06
Nodes (35): dependencies, class-variance-authority@^0.7.1, cmdk@^1.1.1, date-fns@^4.1.0, lucide-react@^0.575.0, @radix-ui/react-avatar@^1.1.11, @radix-ui/react-collapsible@^1.1.12, @radix-ui/react-dialog@^1.1.15 (+27 more)

### Community 6 - "Linting and Test Setup"
Cohesion: 0.05
Nodes (39): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0 (+31 more)

### Community 7 - "Platform and Project Docs"
Cohesion: 0.07
Nodes (26): Lovable Native Connectors, Lovable Project Integration, Shell.tsx Header/Footer wrapping <Outlet /> in __root, Site Content in src/lib/site.ts, Google Fonts (Fraunces, Inter, JetBrains Mono), index.html App Entry (#root, /src/main.tsx), Admin Username/Password Auth (PBKDF2-SHA-256), Cloudflare Worker API with R2 BUCKET binding (+18 more)

### Community 8 - "ProcessScene"
Cohesion: 0.08
Nodes (11): ProcessScene, loop(), ProcessSceneOptions, ProcessStage, SUN, tmp, media(), ProcessShowcase() (+3 more)

### Community 9 - "Data Intelligence Hero"
Cohesion: 0.11
Nodes (17): DataIntelligenceHero(), EarthSection, SceneBoundary, StaticEarth(), EarthProps, EarthSection(), Strata(), boundary() (+9 more)

### Community 10 - "react"
Cohesion: 0.09
Nodes (22): class-variance-authority, react, Alert, AlertDescription, AlertTitle, alertVariants, Badge(), BadgeProps (+14 more)

### Community 11 - "Dialogs, Buttons and Calendar"
Cohesion: 0.12
Nodes (22): @radix-ui/react-slot, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter(), AlertDialogHeader(), AlertDialogOverlay (+14 more)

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
Cohesion: 0.20
Nodes (12): FormControl, FormDescription, FormFieldContext, FormFieldContextValue, FormItem, FormItemContext, FormItemContextValue, FormLabel (+4 more)

### Community 19 - "investmentScene.js"
Cohesion: 0.18
Nodes (34): arrow(), base(), box(), buildInvestmentScene(), C, circle(), cleanLabel(), cyl() (+26 more)

### Community 20 - "cms.ts"
Cohesion: 0.20
Nodes (14): send(), bytes(), cms(), commit(), detectedMime(), field(), HttpError, input() (+6 more)

### Community 21 - "fields.ts"
Cohesion: 0.09
Nodes (45): three, beamPump(), update(), building(), column(), drillingRig(), update(), fence() (+37 more)

### Community 22 - "breadcrumb.tsx"
Cohesion: 0.25
Nodes (7): Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator()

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

### Community 32 - "select.tsx"
Cohesion: 0.32
Nodes (7): SelectContent, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger

### Community 34 - "menubar.tsx"
Cohesion: 0.12
Nodes (11): Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarLabel, MenubarRadioItem, MenubarSeparator, MenubarShortcut() (+3 more)

### Community 36 - "t"
Cohesion: 0.19
Nodes (16): CredibilityStrip(), HomeSections(), HowWeWork(), PhotoSlot(), Lifecycle(), SectorsSection(), ServiceDiagram(), ServicesSection() (+8 more)

### Community 37 - "engine.ts"
Cohesion: 0.14
Nodes (14): EngineOptions, HAZE, Pin, tmp, tmp2, createGroundedSky(), ENVIRONMENT_ROTATION, ENVIRONMENT_URL (+6 more)

### Community 38 - "EngineeringEngine"
Cohesion: 0.16
Nodes (4): clamp01(), EngineeringEngine, loop(), smooth()

### Community 39 - "lucide-react"
Cohesion: 0.11
Nodes (13): lucide-react, AccordionContent, AccordionItem, AccordionTrigger, Checkbox, InputOTP, InputOTPGroup, InputOTPSeparator (+5 more)

### Community 40 - "package.json"
Cohesion: 0.08
Nodes (24): @radix-ui/react-alert-dialog@^1.1.15, @radix-ui/react-context-menu@^2.2.16, @radix-ui/react-scroll-area@^1.2.10, @radix-ui/react-separator@^1.1.8, @radix-ui/react-switch@^1.2.6, @radix-ui/react-toggle-group@^1.1.11, @radix-ui/react-tooltip@^1.2.8, react-day-picker@^9.14.0 (+16 more)

### Community 41 - "@tanstack/react-router"
Cohesion: 0.14
Nodes (20): @tanstack/react-router, Breadcrumbs(), labels, ClientSeo(), LanguageSwitcher(), MotionGuard(), NavigationEffects(), Footer() (+12 more)

### Community 42 - "carousel.tsx"
Cohesion: 0.17
Nodes (13): Carousel, CarouselApi, CarouselContent, CarouselContext, CarouselContextProps, CarouselItem, CarouselNext, CarouselOptions (+5 more)

### Community 43 - "projects.tsx"
Cohesion: 0.11
Nodes (22): FULL, InvestmentWorkflow(), Stage, STAGES, ProjectLifecycle(), STAGES, ServiceSketch(), SKETCHES (+14 more)

### Community 44 - "materials.ts"
Cohesion: 0.22
Nodes (13): addSurfaceDetail(), baseName(), BUMP, effectUniforms, isGroundMaterial(), isRock(), Kind, KIND_CODE (+5 more)

### Community 45 - "site.ts"
Cohesion: 0.23
Nodes (8): homeSectors, homeServices, workSteps, HomeServiceDetail(), Service, serviceDetails, Route, ServicePage()

### Community 46 - ".load"
Cohesion: 0.19
Nodes (5): disposeObject(), createShadowCatcher(), DustPlume, isSeeThrough(), EngineeringSceneDef

### Community 47 - "EngineeringExplorer"
Cohesion: 0.25
Nodes (4): EngineeringExplorer(), reset(), toggleExplore(), media()

### Community 49 - "seo.ts"
Cohesion: 0.23
Nodes (8): Env, fetch(), escape(), pages, seoHead(), seoPaths, sitemap(), siteOrigin

### Community 50 - "EngineeringExplorer.tsx"
Cohesion: 0.19
Nodes (10): @testing-library/react, vitest, EngineeringExplorerProps, Status, conceptualNotice, engineeringScenes, SceneId, SceneLabel (+2 more)

### Community 51 - "publishing.test.ts"
Cohesion: 0.22
Nodes (6): MemoryBucket, setup(), request(), testHash, Bucket, StoredObject

### Community 54 - "Graphify knowledge graph"
Cohesion: 0.29
Nodes (6): Graphify knowledge graph, Keeping the graph current, One-time setup on a new machine, Removing Graphify, Using the graph in future Claude Code sessions, What is in the repository

## Knowledge Gaps
- **10 isolated node(s):** `graphify Knowledge Graph Tooling Instructions`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `Site Content in src/lib/site.ts`, `Google Fonts (Fraunces, Inter, JetBrains Mono)`, `Eight-hour Server-side Sessions (hashed token, HttpOnly SameSite=Strict cookies)` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 277 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `meta`, `Sidebar and Sheet UI`, `Menus, Cards and Tables UI`, `Publishing Studio and Articles`, `dependencies`, `ProcessScene`, `Data Intelligence Hero`, `Dialogs, Buttons and Calendar`, `Pumpjack Animation`, `Command Palette UI`, `Form and Label UI`, `breadcrumb.tsx`, `Chart UI`, `Drawer UI`, `Navigation Menu UI`, `select.tsx`, `menubar.tsx`, `t`, `lucide-react`, `package.json`, `@tanstack/react-router`, `carousel.tsx`, `projects.tsx`, `EngineeringExplorer.tsx`?**
  _High betweenness centrality (0.299) - this node is a cross-community bridge._
- **What connects `graphify Knowledge Graph Tooling Instructions`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `Site Content in src/lib/site.ts` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `meta` be split into smaller, more focused modules?**
  _Cohesion score 0.12807881773399016 - nodes in this community are weakly interconnected._
- **Why does `three` connect `fields.ts` to `dependencies`, `ProcessScene`, `Data Intelligence Hero`, `Build and Content Scripts`, `engine.ts`, `package.json`, `materials.ts`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **Should `Sidebar and Sheet UI` be split into smaller, more focused modules?**
  _Cohesion score 0.060408163265306125 - nodes in this community are weakly interconnected._
- **Why does `@tanstack/react-router` connect `@tanstack/react-router` to `meta`, `Publishing Studio and Articles`, `dependencies`, `ProcessScene`, `Data Intelligence Hero`, `t`, `package.json`, `projects.tsx`, `site.ts`, `EngineeringExplorer.tsx`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `Menus, Cards and Tables UI` be split into smaller, more focused modules?**
  _Cohesion score 0.08282828282828283 - nodes in this community are weakly interconnected._