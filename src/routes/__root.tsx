import {t} from '../i18n';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, useRouterState, HeadContent, type ErrorComponentProps, } from "@tanstack/react-router";
import { Header, Footer } from "../components/Shell";
import {ClientSeo} from "../components/ClientSeo";
import {MotionGuard} from "../components/MotionGuard";
import { TypeMotion } from "../components/TypeMotion";
import { NavigationEffects } from "../components/NavigationEffects";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { company } from "../lib/site";
function NotFoundComponent() {
    return (<div className="flex min-h-[70vh] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">{t("ui_c35a9fc52bb5")}</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t("ui_bc3023b36063")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("ui_c9f0194746f4")}</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">{t("ui_745bbf38f5c7")}</Link>
        </div>
      </div>
    </div>);
}
function ErrorComponent({ error, reset }: ErrorComponentProps) {
    console.error(error);
    const router = useRouter();
    return (<div className="flex min-h-[70vh] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{t("ui_d168bc75821f")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("ui_8013f635c2a9")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => {
            router.invalidate();
            reset();
        }} className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">{t("ui_2a2b437d474b")}</button>
          <a href="/" className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent">{t("ui_745bbf38f5c7")}</a>
        </div>
      </div>
    </div>);
}
export const Route = createRootRouteWithContext<{
    queryClient: QueryClient;
}>()({
    head: () => ({
        meta: [
            { title: `${company.name} — Resource Project Advisory` },
            { name: "description", content: company.description },
            { property: "og:title", content: `${company.name} — Resource Project Advisory` },
            { property: "og:description", content: company.description },
            { property: "og:type", content: "website" },
        ],
    }),
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
});
function RootComponent() {
    const { queryClient } = Route.useRouteContext();
    const isStudio = useRouterState({ select: state => state.location.pathname.startsWith("/admin") });
    return (<QueryClientProvider client={queryClient}>
      <HeadContent />
      <NavigationEffects /><MotionGuard />{!isStudio&&<TypeMotion />}{!isStudio&&<ClientSeo/>}
      <a className="skip-link" href="#main-content">{t("ui_0a4470d64e9d")}</a>
      {!isStudio && <Header />}
      <main id="main-content" tabIndex={-1}>
        {!isStudio && <Breadcrumbs />}
        <Outlet />
      </main>
      {!isStudio && <Footer />}
    </QueryClientProvider>);
}
