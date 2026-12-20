# Graph Report - Zarvan  (2026-12-20)

## Corpus Check
- 158 files · ~58,096 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .toml 1)

## Summary
- 1075 nodes · 2331 edges · 58 communities (42 shown, 16 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 95 edges (avg confidence: 0.85)
- Token cost: 57,826 input · 0 output

## Graph Freshness
- Built from commit: `f6d60387`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- meta
- Worker CMS, Auth and SEO
- Sidebar and Sheet UI
- Menus, Cards and Tables UI
- Publishing Studio and Articles
- dependencies
- Linting and Test Setup
- Platform and Project Docs
- package.json
- Data Intelligence Hero
- React Overlay Primitives
- Dialogs, Buttons and Calendar
- TypeScript Compiler Config
- Server Entry and Error Capture
- Build and Content Scripts
- Pumpjack Animation
- shadcn Component Config
- Command Palette UI
- Form and Label UI
- Alerts, Badges and Toggles
- @hookform/resolvers@^5.2.2
- fields.ts
- lucide-react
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
- Collapsible UI
- @radix-ui/react-aspect-ratio
- t
- engine.ts
- EngineeringEngine
- @radix-ui/react-alert-dialog
- @radix-ui/react-context-menu
- @tanstack/react-router
- carousel.tsx
- projects.tsx
- materials.ts
- site.ts
- @radix-ui/react-menubar
- EngineeringExplorer.tsx
- Graphify Tooling Note
- DustPlume
- @radix-ui/react-slider
- @radix-ui/react-tabs
- cmdk
- embla-carousel-react
- input-otp
- @radix-ui/react-toggle-group
- tailwindcss@^4.3.5
- @radix-ui/react-toggle

## God Nodes (most connected - your core abstractions)
1. `cn()` - 220 edges
2. `react` - 63 edges
3. `t()` - 39 edges
4. `EngineeringEngine` - 31 edges
5. `@tanstack/react-router` - 30 edges
6. `buildOilfield()` - 28 edges
7. `cms()` - 25 edges
8. `meta()` - 23 edges
9. `compilerOptions` - 23 edges
10. `buildProcessing()` - 22 edges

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

## Communities (58 total, 16 thin omitted)

### Community 0 - "meta"
Cohesion: 0.11
Nodes (29): @tanstack/react-router, ProjectLifecycle(), SectorExplorer(), PageHero(), fetchArticles(), useArticles(), company, contact (+21 more)

### Community 1 - "Worker CMS, Auth and SEO"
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
Nodes (28): @tanstack/react-query@^5.101.1, @tanstack/react-query, ArticleView(), api(), ArticleDoc, ArticleRecord, ArticleRevision, ArticleSnapshot (+20 more)

### Community 5 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, clsx@^2.1.1, date-fns@^4.1.0, lucide-react@^0.575.0, @radix-ui/react-accordion@^1.2.12, @radix-ui/react-dialog@^1.1.15, @radix-ui/react-dropdown-menu@^2.1.16, @radix-ui/react-hover-card@^1.1.15 (+31 more)

### Community 6 - "Linting and Test Setup"
Cohesion: 0.06
Nodes (37): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0 (+29 more)

### Community 7 - "Platform and Project Docs"
Cohesion: 0.07
Nodes (26): Lovable Native Connectors, Lovable Project Integration, Shell.tsx Header/Footer wrapping <Outlet /> in __root, Site Content in src/lib/site.ts, Google Fonts (Fraunces, Inter, JetBrains Mono), index.html App Entry (#root, /src/main.tsx), Admin Username/Password Auth (PBKDF2-SHA-256), Cloudflare Worker API with R2 BUCKET binding (+18 more)

### Community 8 - "package.json"
Cohesion: 0.07
Nodes (26): @radix-ui/react-avatar@^1.1.11, @radix-ui/react-checkbox@^1.3.3, @radix-ui/react-navigation-menu@^1.2.14, @radix-ui/react-progress@^1.1.8, @radix-ui/react-select@^2.2.6, @radix-ui/react-separator@^1.1.8, @radix-ui/react-switch@^1.2.6, react-dom@^19.2.0 (+18 more)

### Community 9 - "Data Intelligence Hero"
Cohesion: 0.11
Nodes (17): DataIntelligenceHero(), EarthSection, SceneBoundary, StaticEarth(), EarthProps, EarthSection(), Strata(), boundary() (+9 more)

### Community 10 - "React Overlay Primitives"
Cohesion: 0.08
Nodes (20): react, AccordionContent, AccordionItem, AccordionTrigger, Avatar, AvatarFallback, AvatarImage, HoverCardContent (+12 more)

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
Cohesion: 0.14
Nodes (12): @testing-library/react@^16.0.0, @testing-library/react, advanceFluid(), C, deg(), initial, P, prefersReduced() (+4 more)

### Community 16 - "shadcn Component Config"
Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 17 - "Command Palette UI"
Cohesion: 0.14
Nodes (15): Command, CommandDialog(), CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator (+7 more)

### Community 18 - "Form and Label UI"
Cohesion: 0.18
Nodes (14): @radix-ui/react-label@^2.1.8, @radix-ui/react-label, FormControl, FormDescription, FormFieldContext, FormFieldContextValue, FormItem, FormItemContext (+6 more)

### Community 19 - "Alerts, Badges and Toggles"
Cohesion: 0.15
Nodes (14): class-variance-authority@^0.7.1, class-variance-authority, Alert, AlertDescription, AlertTitle, alertVariants, Badge(), BadgeProps (+6 more)

### Community 21 - "fields.ts"
Cohesion: 0.09
Nodes (45): three, beamPump(), update(), building(), column(), drillingRig(), update(), fence() (+37 more)

### Community 22 - "lucide-react"
Cohesion: 0.11
Nodes (15): lucide-react, Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator() (+7 more)

### Community 23 - "Vite Build Toolchain"
Cohesion: 0.13
Nodes (12): @tailwindcss/vite@^4.3.5, @tanstack/router-plugin@1.168.43, vite-tsconfig-paths@^6.0.2, vite@8.1.7, @vitejs/plugin-react@^5.2.0, vitest@^4.1.12, @tailwindcss/vite, @tanstack/router-plugin (+4 more)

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
Cohesion: 0.18
Nodes (15): CredibilityStrip(), homeSectors, HomeSections(), HowWeWork(), PhotoSlot(), Lifecycle(), SectorsSection(), ServiceDiagram() (+7 more)

### Community 37 - "engine.ts"
Cohesion: 0.14
Nodes (14): EngineOptions, HAZE, Pin, tmp, tmp2, createGroundedSky(), ENVIRONMENT_ROTATION, ENVIRONMENT_URL (+6 more)

### Community 38 - "EngineeringEngine"
Cohesion: 0.16
Nodes (4): clamp01(), EngineeringEngine, loop(), smooth()

### Community 41 - "@tanstack/react-router"
Cohesion: 0.14
Nodes (19): Breadcrumbs(), ClientSeo(), LanguageSwitcher(), MotionGuard(), NavigationEffects(), Footer(), Header(), links (+11 more)

### Community 42 - "carousel.tsx"
Cohesion: 0.17
Nodes (13): Carousel, CarouselApi, CarouselContent, CarouselContext, CarouselContextProps, CarouselItem, CarouselNext, CarouselOptions (+5 more)

### Community 43 - "projects.tsx"
Cohesion: 0.23
Nodes (11): STAGES, ServiceSketch(), SKETCHES, Project, projects, clean(), Projects(), serviceFor() (+3 more)

### Community 44 - "materials.ts"
Cohesion: 0.22
Nodes (13): addSurfaceDetail(), baseName(), BUMP, effectUniforms, isGroundMaterial(), isRock(), Kind, KIND_CODE (+5 more)

### Community 45 - "site.ts"
Cohesion: 0.18
Nodes (12): labels, homeServices, workSteps, HomeServiceDetail(), about, Insight, insights, Sector (+4 more)

### Community 47 - "EngineeringExplorer.tsx"
Cohesion: 0.12
Nodes (15): EngineeringExplorer(), reset(), selectScene(), toggleExplore(), EngineeringExplorerProps, headerOffset(), media(), scrollProgress() (+7 more)

### Community 49 - "DustPlume"
Cohesion: 0.21
Nodes (5): disposeObject(), createShadowCatcher(), DustPlume, isSeeThrough(), EngineeringSceneDef

## Knowledge Gaps
- **10 isolated node(s):** `graphify Knowledge Graph Tooling Instructions`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `Site Content in src/lib/site.ts`, `Google Fonts (Fraunces, Inter, JetBrains Mono)`, `Eight-hour Server-side Sessions (hashed token, HttpOnly SameSite=Strict cookies)` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 254 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `React Overlay Primitives` to `meta`, `Sidebar and Sheet UI`, `Menus, Cards and Tables UI`, `Publishing Studio and Articles`, `dependencies`, `package.json`, `Data Intelligence Hero`, `Dialogs, Buttons and Calendar`, `Pumpjack Animation`, `Command Palette UI`, `Form and Label UI`, `Alerts, Badges and Toggles`, `lucide-react`, `Chart UI`, `Drawer UI`, `Navigation Menu UI`, `select.tsx`, `t`, `@tanstack/react-router`, `carousel.tsx`, `projects.tsx`, `site.ts`, `EngineeringExplorer.tsx`?**
  _High betweenness centrality (0.312) - this node is a cross-community bridge._
- **What connects `graphify Knowledge Graph Tooling Instructions`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `Site Content in src/lib/site.ts` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `meta` be split into smaller, more focused modules?**
  _Cohesion score 0.10668563300142248 - nodes in this community are weakly interconnected._
- **Why does `three` connect `fields.ts` to `dependencies`, `package.json`, `Data Intelligence Hero`, `Build and Content Scripts`, `engine.ts`, `materials.ts`?**
  _High betweenness centrality (0.138) - this node is a cross-community bridge._
- **Should `Worker CMS, Auth and SEO` be split into smaller, more focused modules?**
  _Cohesion score 0.05462962962962963 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `Menus, Cards and Tables UI` to `Sidebar and Sheet UI`, `React Overlay Primitives`, `Dialogs, Buttons and Calendar`, `Command Palette UI`, `Form and Label UI`, `Alerts, Badges and Toggles`, `lucide-react`, `Chart UI`, `Drawer UI`, `Navigation Menu UI`, `select.tsx`, `carousel.tsx`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `Sidebar and Sheet UI` be split into smaller, more focused modules?**
  _Cohesion score 0.060408163265306125 - nodes in this community are weakly interconnected._