import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthProvider } from "@/lib/auth-context";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Predictions from "@/pages/predictions";
import PredictionDetail from "@/pages/prediction-detail";
import History from "@/pages/history";
import Analytics from "@/pages/analytics";
import Leaderboard from "@/pages/leaderboard";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Admin from "@/pages/admin";
import AdminUsers from "@/pages/admin-users";
import AdminSettings from "@/pages/admin-settings";

function MainLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 p-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/">
        <MainLayout>
          <Dashboard />
        </MainLayout>
      </Route>
      <Route path="/predictions">
        <MainLayout>
          <Predictions />
        </MainLayout>
      </Route>
      <Route path="/predictions/:id">
        <MainLayout>
          <PredictionDetail />
        </MainLayout>
      </Route>
      <Route path="/history">
        <MainLayout>
          <History />
        </MainLayout>
      </Route>
      <Route path="/analytics">
        <MainLayout>
          <Analytics />
        </MainLayout>
      </Route>
      <Route path="/leaderboard">
        <MainLayout>
          <Leaderboard />
        </MainLayout>
      </Route>
      <Route path="/admin">
        <MainLayout>
          <Admin />
        </MainLayout>
      </Route>
      <Route path="/admin/users">
        <MainLayout>
          <AdminUsers />
        </MainLayout>
      </Route>
      <Route path="/admin/settings">
        <MainLayout>
          <AdminSettings />
        </MainLayout>
      </Route>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route>
        <MainLayout>
          <NotFound />
        </MainLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="winmix-ui-theme">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
