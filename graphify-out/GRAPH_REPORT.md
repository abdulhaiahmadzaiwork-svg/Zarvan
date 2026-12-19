# Graph Report - Zarvan  (2026-12-19)

## Corpus Check
- 144 files · ~31,624 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .toml 1)

## Summary
- 887 nodes · 1852 edges · 50 communities (34 shown, 16 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.85)
- Token cost: 57,826 input · 0 output

## Graph Freshness
- Built from commit: `cf6a783c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Site Content and Page Shell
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
- Menubar UI
- Carousel UI
- Accordion and OTP UI
- Vite Build Toolchain
- Chart UI
- npm Scripts
- Drawer UI
- Navigation Menu UI
- steps
- Lovable Error Reporting
- Toast Notifications
- Dependency Overrides
- esbuild
- Graphify knowledge graph
- Collapsible UI
- @testing-library/jest-dom
- clsx
- input-otp
- @radix-ui/react-accordion
- Progress Dependency
- @radix-ui/react-checkbox
- @radix-ui/react-menubar
- @radix-ui/react-navigation-menu
- @radix-ui/react-switch
- React Three Fiber Dependency
- Recharts Dependency
- tailwind-merge
- three
- Graphify Tooling Note
- tw-animate-css@^1.3.4

## God Nodes (most connected - your core abstractions)
1. `cn()` - 220 edges
2. `react` - 58 edges
3. `t()` - 39 edges
4. `@tanstack/react-router` - 27 edges
5. `cms()` - 25 edges
6. `compilerOptions` - 23 edges
7. `meta()` - 21 edges
8. `lucide-react` - 21 edges
9. `PageHero()` - 17 edges
10. `passwordLogin()` - 14 edges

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

## Communities (50 total, 16 thin omitted)

### Community 0 - "Site Content and Page Shell"
Cohesion: 0.06
Nodes (68): @tanstack/react-router, Breadcrumbs(), labels, ClientSeo(), CredibilityStrip(), homeSectors, homeServices, workSteps (+60 more)

### Community 1 - "Worker CMS, Auth and SEO"
Cohesion: 0.06
Nodes (49): vitest@^4.1.12, vitest, localCms(), MemoryBucket, send(), setup(), request(), testHash (+41 more)

### Community 2 - "Sidebar and Sheet UI"
Cohesion: 0.05
Nodes (40): Input, Separator, SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay (+32 more)

### Community 3 - "Menus, Cards and Tables UI"
Cohesion: 0.08
Nodes (43): Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator(), Card (+35 more)

### Community 4 - "Publishing Studio and Articles"
Cohesion: 0.08
Nodes (30): @tanstack/react-query@^5.101.1, @tanstack/react-query, ArticleView(), api(), ArticleDoc, ArticleRecord, ArticleRevision, ArticleSnapshot (+22 more)

### Community 5 - "dependencies"
Cohesion: 0.05
Nodes (40): dependencies, class-variance-authority@^0.7.1, date-fns@^4.1.0, embla-carousel-react@^8.6.0, @hookform/resolvers@^5.2.2, @radix-ui/react-alert-dialog@^1.1.15, @radix-ui/react-avatar@^1.1.11, @radix-ui/react-context-menu@^2.2.16 (+32 more)

### Community 6 - "Linting and Test Setup"
Cohesion: 0.07
Nodes (33): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0 (+25 more)

### Community 7 - "Platform and Project Docs"
Cohesion: 0.07
Nodes (26): Lovable Native Connectors, Lovable Project Integration, Shell.tsx Header/Footer wrapping <Outlet /> in __root, Site Content in src/lib/site.ts, Google Fonts (Fraunces, Inter, JetBrains Mono), index.html App Entry (#root, /src/main.tsx), Admin Username/Password Auth (PBKDF2-SHA-256), Cloudflare Worker API with R2 BUCKET binding (+18 more)

### Community 8 - "package.json"
Cohesion: 0.07
Nodes (26): cmdk@^1.1.1, @radix-ui/react-aspect-ratio@^1.1.8, @radix-ui/react-popover@^1.1.15, @radix-ui/react-radio-group@^1.3.8, @radix-ui/react-select@^2.2.6, @radix-ui/react-slot@^1.2.4, @radix-ui/react-tabs@^1.1.13, @radix-ui/react-toggle-group@^1.1.11 (+18 more)

### Community 9 - "Data Intelligence Hero"
Cohesion: 0.13
Nodes (13): DataIntelligenceHero(), EarthSection, SceneBoundary, StaticEarth(), EarthProps, EarthSection(), Strata(), boundary() (+5 more)

### Community 10 - "React Overlay Primitives"
Cohesion: 0.09
Nodes (18): react, AccordionContent, AccordionItem, AccordionTrigger, Avatar, AvatarFallback, AvatarImage, Checkbox (+10 more)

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
Cohesion: 0.18
Nodes (12): back, base, camera, charcoal, colours, front, gold, marker (+4 more)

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
Cohesion: 0.16
Nodes (13): class-variance-authority, Alert, AlertDescription, AlertTitle, alertVariants, Badge(), BadgeProps, badgeVariants (+5 more)

### Community 20 - "Menubar UI"
Cohesion: 0.12
Nodes (11): Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarLabel, MenubarRadioItem, MenubarSeparator, MenubarShortcut() (+3 more)

### Community 21 - "Carousel UI"
Cohesion: 0.17
Nodes (13): Carousel, CarouselApi, CarouselContent, CarouselContext, CarouselContextProps, CarouselItem, CarouselNext, CarouselOptions (+5 more)

### Community 22 - "Accordion and OTP UI"
Cohesion: 0.12
Nodes (15): lucide-react@^0.575.0, lucide-react, InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot, ResizableHandle(), ResizablePanelGroup() (+7 more)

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

### Community 32 - "esbuild"
Cohesion: 0.22
Nodes (5): esbuild@^0.28.2, typescript@^5.8.3, esbuild, typescript, files

### Community 33 - "Graphify knowledge graph"
Cohesion: 0.29
Nodes (6): Graphify knowledge graph, Keeping the graph current, One-time setup on a new machine, Removing Graphify, Using the graph in future Claude Code sessions, What is in the repository

## Knowledge Gaps
- **10 isolated node(s):** `graphify Knowledge Graph Tooling Instructions`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `Site Content in src/lib/site.ts`, `Google Fonts (Fraunces, Inter, JetBrains Mono)`, `Eight-hour Server-side Sessions (hashed token, HttpOnly SameSite=Strict cookies)` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 206 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `React Overlay Primitives` to `Site Content and Page Shell`, `Sidebar and Sheet UI`, `Menus, Cards and Tables UI`, `Publishing Studio and Articles`, `dependencies`, `package.json`, `Data Intelligence Hero`, `Dialogs, Buttons and Calendar`, `Pumpjack Animation`, `Command Palette UI`, `Form and Label UI`, `Alerts, Badges and Toggles`, `Menubar UI`, `Carousel UI`, `Accordion and OTP UI`, `Chart UI`, `Drawer UI`, `Navigation Menu UI`?**
  _High betweenness centrality (0.260) - this node is a cross-community bridge._
- **What connects `graphify Knowledge Graph Tooling Instructions`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `Site Content in src/lib/site.ts` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Site Content and Page Shell` be split into smaller, more focused modules?**
  _Cohesion score 0.05521576622494054 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `Menus, Cards and Tables UI` to `Sidebar and Sheet UI`, `React Overlay Primitives`, `Dialogs, Buttons and Calendar`, `Command Palette UI`, `Form and Label UI`, `Alerts, Badges and Toggles`, `Menubar UI`, `Carousel UI`, `Accordion and OTP UI`, `Chart UI`, `Drawer UI`, `Navigation Menu UI`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **Should `Worker CMS, Auth and SEO` be split into smaller, more focused modules?**
  _Cohesion score 0.062456140350877196 - nodes in this community are weakly interconnected._
- **Why does `@tanstack/react-router` connect `Site Content and Page Shell` to `Publishing Studio and Articles`, `dependencies`, `package.json`, `Data Intelligence Hero`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `Sidebar and Sheet UI` be split into smaller, more focused modules?**
  _Cohesion score 0.05450733752620545 - nodes in this community are weakly interconnected._