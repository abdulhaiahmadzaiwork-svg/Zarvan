# Graph Report - Zarvan  (2026-12-19)

## Corpus Check
- Corpus is ~30,691 words - fits in a single context window. You may not need a graph.

## Summary
- 854 nodes · 1820 edges · 49 communities (32 shown, 17 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.85)
- Token cost: 57,826 input · 0 output

## Community Hubs (Navigation)
- Site Content and Page Shell
- Worker CMS, Auth and SEO
- Sidebar and Sheet UI
- Menus, Cards and Tables UI
- Publishing Studio and Articles
- Runtime UI Dependencies
- Linting and Test Setup
- Platform and Project Docs
- Radix Package Dependencies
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
- Select UI
- Lovable Error Reporting
- Toast Notifications
- Dependency Overrides
- Sidebar Context API
- Aspect Ratio UI
- Collapsible UI
- date-fns Dependency
- Avatar Dependency
- Context Menu Dependency
- Dialog Dependency
- Progress Dependency
- Separator Dependency
- Slot Dependency
- Day Picker Dependency
- React DOM Dependency
- React Three Fiber Dependency
- Recharts Dependency
- Vaul Drawer Dependency
- Zod Dependency
- Graphify Tooling Note

## God Nodes (most connected - your core abstractions)
1. `cn()` - 220 edges
2. `react` - 58 edges
3. `t()` - 39 edges
4. `@tanstack/react-router` - 27 edges
5. `cms()` - 24 edges
6. `compilerOptions` - 23 edges
7. `lucide-react` - 21 edges
8. `meta()` - 21 edges
9. `PageHero()` - 17 edges
10. `Admin()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Store` --references--> `ArticleRecord`  [EXTRACTED]
  worker/cms.ts → src/lib/articles.ts
- `request()` --calls--> `cms()`  [EXTRACTED]
  src/test/publishing.test.ts → worker/cms.ts
- `send()` --calls--> `cms()`  [EXTRACTED]
  src/test/publishing.test.ts → worker/cms.ts
- `Do Not Edit Auto-generated Files` --conceptually_related_to--> `routeTree.gen.ts (auto-generated)`  [INFERRED]
  AGENTS.md → src/routes/README.md
- `Shell.tsx Header/Footer wrapping <Outlet /> in __root` --references--> `__root.tsx App Shell (preserve <Outlet />)`  [INFERRED]
  AGENTS.md → src/routes/README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Admin Authentication Flow (owner identity + password + sessions)** — readme_sites_owner_identity, readme_admin_password_auth, readme_server_side_sessions, readme_publishing_studio [EXTRACTED 1.00]
- **Article Content Pipeline (seed JSON -> Worker -> R2 store)** — readme_json_content_data, readme_cloudflare_worker_api, readme_cms_articles_store, readme_local_file_backed_bucket [INFERRED 0.85]
- **Lovable-managed Resources** — agents_lovable_managed_database, agents_lovable_ai_gateway, agents_lovable_connectors, agents_secrets_policy, agents_generated_files_rule [EXTRACTED 1.00]

## Communities (49 total, 17 thin omitted)

### Community 0 - "Site Content and Page Shell"
Cohesion: 0.05
Nodes (70): @tanstack/react-router, Breadcrumbs(), labels, ClientSeo(), CredibilityStrip(), homeSectors, homeServices, workSteps (+62 more)

### Community 1 - "Worker CMS, Auth and SEO"
Cohesion: 0.06
Nodes (50): vitest@^4.1.12, vitest, localCms(), languages, MemoryBucket, send(), setup(), request() (+42 more)

### Community 2 - "Sidebar and Sheet UI"
Cohesion: 0.06
Nodes (39): Input, Separator, SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay (+31 more)

### Community 3 - "Menus, Cards and Tables UI"
Cohesion: 0.08
Nodes (43): Breadcrumb, BreadcrumbEllipsis(), BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator(), Card (+35 more)

### Community 4 - "Publishing Studio and Articles"
Cohesion: 0.09
Nodes (27): @tanstack/react-query@^5.101.1, @tanstack/react-query, ArticleView(), api(), ArticleDoc, ArticleRecord, ArticleRevision, ArticleSnapshot (+19 more)

### Community 5 - "Runtime UI Dependencies"
Cohesion: 0.05
Nodes (38): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, cmdk@^1.1.1, embla-carousel-react@^8.6.0, @hookform/resolvers@^5.2.2, input-otp@^1.4.2, @radix-ui/react-accordion@^1.2.12 (+30 more)

### Community 6 - "Linting and Test Setup"
Cohesion: 0.06
Nodes (35): devDependencies, eslint@^9.32.0, eslint-config-prettier@^10.1.1, @eslint/js@^9.32.0, eslint-plugin-prettier@^5.2.6, eslint-plugin-react-hooks@^5.2.0, eslint-plugin-react-refresh@^0.4.20, globals@^15.15.0 (+27 more)

### Community 7 - "Platform and Project Docs"
Cohesion: 0.07
Nodes (26): Lovable Native Connectors, Lovable Project Integration, Shell.tsx Header/Footer wrapping <Outlet /> in __root, Site Content in src/lib/site.ts, Google Fonts (Fraunces, Inter, JetBrains Mono), index.html App Entry (#root, /src/main.tsx), Admin Username/Password Auth (PBKDF2-SHA-256), Cloudflare Worker API with R2 BUCKET binding (+18 more)

### Community 8 - "Radix Package Dependencies"
Cohesion: 0.07
Nodes (26): @radix-ui/react-checkbox@^1.3.3, @radix-ui/react-dropdown-menu@^2.1.16, @radix-ui/react-menubar@^1.1.16, @radix-ui/react-navigation-menu@^1.2.14, @radix-ui/react-scroll-area@^1.2.10, @radix-ui/react-select@^2.2.6, @radix-ui/react-slider@^1.3.6, @radix-ui/react-switch@^1.2.6 (+18 more)

### Community 9 - "Data Intelligence Hero"
Cohesion: 0.13
Nodes (13): DataIntelligenceHero(), EarthSection, SceneBoundary, StaticEarth(), EarthProps, EarthSection(), Strata(), boundary() (+5 more)

### Community 10 - "React Overlay Primitives"
Cohesion: 0.11
Nodes (15): react, Avatar, AvatarFallback, AvatarImage, Checkbox, HoverCardContent, PopoverContent, Progress (+7 more)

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
Cohesion: 0.10
Nodes (17): esbuild@^0.28.2, typescript@^5.8.3, esbuild, typescript, files, back, base, camera (+9 more)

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
Cohesion: 0.14
Nodes (11): lucide-react@^0.575.0, lucide-react, AccordionContent, AccordionItem, AccordionTrigger, InputOTP, InputOTPGroup, InputOTPSeparator (+3 more)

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

### Community 28 - "Select UI"
Cohesion: 0.32
Nodes (7): SelectContent, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger

### Community 29 - "Lovable Error Reporting"
Cohesion: 0.29
Nodes (5): describeThrown(), LovableErrorOptions, LovableEvents, reportLovableError(), Window

### Community 30 - "Toast Notifications"
Cohesion: 0.40
Nodes (3): sonner@^2.0.7, sonner, ToasterProps

### Community 31 - "Dependency Overrides"
Cohesion: 0.50
Nodes (4): overrides, cross-spawn, rolldown, shell-quote

## Knowledge Gaps
- **10 isolated node(s):** `Site Content in src/lib/site.ts`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `graphify Knowledge Graph Tooling Instructions`, `Six Sectors (Mining, Oil & Gas, Infrastructure, Water, Energy, Environment)`, `Eight-hour Server-side Sessions (hashed token, HttpOnly SameSite=Strict cookies)` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 185 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `React Overlay Primitives` to `Site Content and Page Shell`, `Sidebar and Sheet UI`, `Menus, Cards and Tables UI`, `Publishing Studio and Articles`, `Runtime UI Dependencies`, `Radix Package Dependencies`, `Data Intelligence Hero`, `Dialogs, Buttons and Calendar`, `Pumpjack Animation`, `Command Palette UI`, `Form and Label UI`, `Alerts, Badges and Toggles`, `Menubar UI`, `Carousel UI`, `Accordion and OTP UI`, `Chart UI`, `Drawer UI`, `Navigation Menu UI`, `Select UI`?**
  _High betweenness centrality (0.277) - this node is a cross-community bridge._
- **What connects `Site Content in src/lib/site.ts`, `Shell.tsx Header/Footer wrapping <Outlet /> in __root`, `graphify Knowledge Graph Tooling Instructions` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Site Content and Page Shell` be split into smaller, more focused modules?**
  _Cohesion score 0.053562653562653564 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `Menus, Cards and Tables UI` to `Sidebar and Sheet UI`, `React Overlay Primitives`, `Dialogs, Buttons and Calendar`, `Command Palette UI`, `Form and Label UI`, `Alerts, Badges and Toggles`, `Menubar UI`, `Carousel UI`, `Accordion and OTP UI`, `Chart UI`, `Drawer UI`, `Navigation Menu UI`, `Select UI`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._
- **Should `Worker CMS, Auth and SEO` be split into smaller, more focused modules?**
  _Cohesion score 0.061175666438824335 - nodes in this community are weakly interconnected._
- **Why does `@tanstack/react-router` connect `Site Content and Page Shell` to `Publishing Studio and Articles`, `Runtime UI Dependencies`, `Radix Package Dependencies`, `Data Intelligence Hero`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `Sidebar and Sheet UI` be split into smaller, more focused modules?**
  _Cohesion score 0.060408163265306125 - nodes in this community are weakly interconnected._