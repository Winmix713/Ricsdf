import { useQuery } from "@tanstack/react-query";
import { Trophy, Medal, Crown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import type { LeaderboardEntry } from "@shared/schema";

function LeaderboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-40" />
        ))}
      </div>
      <div className="space-y-2">
        {[...Array(10)].map((_, i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    </div>
  );
}

export default function Leaderboard() {
  const { user } = useAuth();

  const { data: leaderboard, isLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/leaderboard"],
  });

  if (isLoading) {
    return <LeaderboardSkeleton />;
  }

  const topThree = leaderboard?.slice(0, 3) || [];
  const rest = leaderboard?.slice(3) || [];

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Medal className="h-5 w-5 text-amber-600" />;
      default:
        return null;
    }
  };

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-br from-yellow-400/20 to-yellow-600/20 border-yellow-500/30";
      case 2:
        return "bg-gradient-to-br from-gray-300/20 to-gray-500/20 border-gray-400/30";
      case 3:
        return "bg-gradient-to-br from-amber-400/20 to-amber-600/20 border-amber-500/30";
      default:
        return "";
    }
  };

  return (
    <div className="space-y-6" data-testid="leaderboard-page">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Trophy className="h-6 w-6 text-primary" />
          Leaderboard
        </h1>
        <p className="text-muted-foreground">
          Top predictors ranked by win rate and profit
        </p>
      </div>

      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[topThree[1], topThree[0], topThree[2]].filter(Boolean).map((entry, index) => {
            const actualRank = index === 0 ? 2 : index === 1 ? 1 : 3;
            const isCurrentUser = user?.id === entry.userId;

            return (
              <Card
                key={entry.userId}
                className={cn(
                  "hover-elevate",
                  getRankBg(actualRank),
                  index === 1 && "md:-mt-4 md:mb-4",
                  isCurrentUser && "ring-2 ring-primary"
                )}
                data-testid={`leaderboard-top-${actualRank}`}
              >
                <CardContent className="p-6 text-center">
                  <div className="flex justify-center mb-3">
                    {getRankIcon(actualRank)}
                  </div>
                  <Avatar className="h-16 w-16 mx-auto mb-3">
                    <AvatarFallback className="text-xl font-bold bg-primary text-primary-foreground">
                      {entry.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="font-semibold text-lg">{entry.username}</h3>
                  {isCurrentUser && (
                    <Badge variant="secondary" className="mt-1">
                      You
                    </Badge>
                  )}
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-2xl font-bold font-mono text-primary">
                        {entry.winRate.toFixed(1)}%
                      </p>
                      <p className="text-xs text-muted-foreground">Win Rate</p>
                    </div>
                    <div>
                      <p
                        className={cn(
                          "text-2xl font-bold font-mono",
                          entry.profit >= 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-red-600 dark:text-red-400"
                        )}
                      >
                        ${Math.abs(entry.profit).toFixed(0)}
                      </p>
                      <p className="text-xs text-muted-foreground">Profit</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-3">
                    {entry.totalPredictions} predictions
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {rest.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">All Rankings</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {rest.map((entry) => {
                const isCurrentUser = user?.id === entry.userId;

                return (
                  <div
                    key={entry.userId}
                    className={cn(
                      "flex items-center gap-4 p-4 hover-elevate",
                      isCurrentUser && "bg-primary/5"
                    )}
                    data-testid={`leaderboard-row-${entry.rank}`}
                  >
                    <div className="w-8 text-center">
                      <span className="text-lg font-bold text-muted-foreground">
                        {entry.rank}
                      </span>
                    </div>
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-muted text-sm font-medium">
                        {entry.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium truncate">{entry.username}</span>
                        {isCurrentUser && (
                          <Badge variant="secondary" className="text-xs">
                            You
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {entry.totalPredictions} predictions
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-medium">{entry.winRate.toFixed(1)}%</p>
                      <p className="text-sm text-muted-foreground">Win Rate</p>
                    </div>
                    <div className="text-right w-24">
                      <p
                        className={cn(
                          "font-mono font-medium",
                          entry.profit >= 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-red-600 dark:text-red-400"
                        )}
                      >
                        {entry.profit >= 0 ? "+" : ""}${entry.profit.toFixed(0)}
                      </p>
                      <p className="text-sm text-muted-foreground">Profit</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {(!leaderboard || leaderboard.length === 0) && (
        <Card>
          <CardContent className="py-12 text-center">
            <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No leaderboard data available yet
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
