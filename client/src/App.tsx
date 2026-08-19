import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { trpc } from "@/lib/trpc";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import SiteShell from "./components/SiteShell";
import { AboutPage, ContactPage, Home, PortfolioPage, ProjectsPage, ServicesPage, SuccessPage } from "./pages/PublicPages";
import AdminPage from "./pages/AdminPage";
import ClientPortal from "./pages/ClientPortal";

function PublicRoute({ children, breadcrumbLabel }: { children: React.ReactNode; breadcrumbLabel?: string }) {
  return <SiteShell breadcrumbLabel={breadcrumbLabel}>{children}</SiteShell>;
}

function VisitorTracker() {
  const [location] = useLocation();
  const recordVisit = trpc.analytics.recordVisit.useMutation();
  useEffect(() => {
    if (location === "/portal" || location === "/admin12-45") return;
    try {
      const key = "zyvenox-anonymous-visitor-id";
      const visitorId = localStorage.getItem(key) ?? (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
      localStorage.setItem(key, visitorId);
      recordVisit.mutate({ visitorId, path: location });
    } catch {
      // Analytics must never block or degrade public navigation.
    }
  }, [location]);
  return null;
}

function Router() {
  return <Switch>
    <Route path="/" component={() => <PublicRoute><Home /></PublicRoute>} />
    <Route path="/services" component={() => <PublicRoute breadcrumbLabel="Services"><ServicesPage /></PublicRoute>} />
    <Route path="/projects" component={() => <PublicRoute breadcrumbLabel="Projects"><ProjectsPage /></PublicRoute>} />
    <Route path="/success-rate" component={() => <PublicRoute breadcrumbLabel="Success rate"><SuccessPage /></PublicRoute>} />
    <Route path="/portfolio" component={() => <PublicRoute breadcrumbLabel="Portfolio"><PortfolioPage /></PublicRoute>} />
    <Route path="/about" component={() => <PublicRoute breadcrumbLabel="About"><AboutPage /></PublicRoute>} />
    <Route path="/contact" component={() => <PublicRoute breadcrumbLabel="Contact"><ContactPage /></PublicRoute>} />
    <Route path="/portal" component={ClientPortal} />
    <Route path="/admin12-45" component={AdminPage} />
    <Route path="/404" component={NotFound} />
    <Route component={NotFound} />
  </Switch>;
}

function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="dark" switchable><TooltipProvider><Toaster /><VisitorTracker /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>;
}

export default App;
