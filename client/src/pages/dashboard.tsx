import { useQuery } from "@tanstack/react-query";
import { Activity, TrendingUp, Wallet, Target, Zap, Clock } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { MatchCard } from "@/components/match-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth-context";
import type { MatchWithTeams, DashboardStats, PredictionWithMatch } from "@shared/schema";

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-4 w-24 mb-3" />
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="h-6 w-32" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: liveMatches, isLoading: liveLoading } = useQuery<MatchWithTeams[]>({
    queryKey: ["/api/matches", "live"],
  });

  const { data: upcomingMatches, isLoading: upcomingLoading } = useQuery<MatchWithTeams[]>({
    queryKey: ["/api/matches", "upcoming"],
  });

  const { data: recentPredictions, isLoading: predictionsLoading } = useQuery<
    PredictionWithMatch[]
  >({
    queryKey: ["/api/predictions/recent"],
    enabled: !!user,
  });

  const isLoading = statsLoading || liveLoading || upcomingLoading;

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6" data-testid="dashboard-page">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">
          {user ? `Welcome back, ${user.username}` : "Dashboard"}
        </h1>
        <p className="text-muted-foreground">
          AI-powered sports predictions at your fingertips
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Live Matches"
          value={stats?.liveMatches || 0}
          icon={Activity}
          subtitle="Currently in progress"
        />
        <StatCard
          title="Upcoming"
          value={stats?.upcomingMatches || 0}
          icon={Clock}
          subtitle="Next 24 hours"
        />
        <StatCard
          title="Active Predictions"
          value={stats?.activePredictions || 0}
          icon={Target}
          subtitle="Pending results"
        />
        <StatCard
          title="Today's Profit"
          value={`$${(stats?.todayProfit || 0).toFixed(2)}`}
          icon={Wallet}
          trend={
            stats?.todayProfit
              ? { value: 12.5, isPositive: stats.todayProfit > 0 }
              : undefined
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {liveMatches && liveMatches.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <Zap className="h-5 w-5 text-red-500" />
                <h2 className="text-lg font-semibold">Live Now</h2>
                <Badge variant="destructive" className="animate-pulse">
                  {liveMatches.length} LIVE
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {liveMatches.slice(0, 4).map((match) => (
                  <MatchCard key={match.id} match={match} showPredictButton={false} />
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">Upcoming Matches</h2>
            </div>
            {upcomingMatches && upcomingMatches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {upcomingMatches.slice(0, 6).map((match) => (
                  <MatchCard key={match.id} match={match} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No upcoming matches available</p>
                </CardContent>
              </Card>
            )}
          </section>
        </div>

        <div className="space-y-6">
          {user && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Your Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Balance</span>
                  <span className="font-mono font-bold text-lg">
                    ${user.balance.toFixed(2)}
                  </span>
                </div>
                <div className="h-px bg-border" />
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold font-mono text-primary">
                      {user.totalPredictions}
                    </p>
                    <p className="text-xs text-muted-foreground">Total</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
                      {user.wonPredictions}
                    </p>
                    <p className="text-xs text-muted-foreground">Won</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold font-mono text-red-600 dark:text-red-400">
                      {user.lostPredictions}
                    </p>
                    <p className="text-xs text-muted-foreground">Lost</p>
                  </div>
                </div>
                {user.totalPredictions > 0 && (
                  <>
                    <div className="h-px bg-border" />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Win Rate</span>
                      <span className="font-mono font-medium">
                        {((user.wonPredictions / user.totalPredictions) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {predictionsLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : recentPredictions && recentPredictions.length > 0 ? (
                <div className="space-y-3">
                  {recentPredictions.slice(0, 5).map((prediction) => (
                    <div
                      key={prediction.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {prediction.match.homeTeam.shortName} vs{" "}
                          {prediction.match.awayTeam.shortName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          ${prediction.stake} @ {prediction.odds.toFixed(2)}
                        </p>
                      </div>
                      <Badge
                        variant={
                          prediction.status === "won"
                            ? "default"
                            : prediction.status === "lost"
                            ? "destructive"
                            : "secondary"
                        }
                        className="shrink-0"
                      >
                        {prediction.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-6">
                  {user ? "No recent predictions" : "Sign in to see your activity"}
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center shrink-0">
                  <Zap className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold">AI-Powered Insights</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Our ML models analyze thousands of data points to provide accurate
                    predictions.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
