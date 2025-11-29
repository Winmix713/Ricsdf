import { useQuery } from "@tanstack/react-query";
import { Filter, TrendingUp, Clock, Zap } from "lucide-react";
import { MatchCard } from "@/components/match-card";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import type { MatchWithTeams } from "@shared/schema";

function PredictionsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-72" />
        ))}
      </div>
    </div>
  );
}

export default function Predictions() {
  const { data: liveMatches, isLoading: liveLoading } = useQuery<MatchWithTeams[]>({
    queryKey: ["/api/matches", "live"],
  });

  const { data: upcomingMatches, isLoading: upcomingLoading } = useQuery<MatchWithTeams[]>({
    queryKey: ["/api/matches", "upcoming"],
  });

  const isLoading = liveLoading || upcomingLoading;

  if (isLoading) {
    return <PredictionsSkeleton />;
  }

  const allMatches = [...(liveMatches || []), ...(upcomingMatches || [])];
  const footballMatches = allMatches.filter((m) => m.sport === "football");
  const basketballMatches = allMatches.filter((m) => m.sport === "basketball");
  const tennisMatches = allMatches.filter((m) => m.sport === "tennis");

  const renderMatches = (matches: MatchWithTeams[]) => {
    if (matches.length === 0) {
      return (
        <Card>
          <CardContent className="py-12 text-center">
            <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No matches available</p>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {matches.map((match) => (
          <MatchCard key={match.id} match={match} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6" data-testid="predictions-page">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-primary" />
          Place Predictions
        </h1>
        <p className="text-muted-foreground">
          Choose a match and make your prediction
        </p>
      </div>

      {liveMatches && liveMatches.length > 0 && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="h-5 w-5 text-red-500" />
            <h2 className="font-semibold">Live Matches</h2>
            <Badge variant="destructive" className="animate-pulse">
              {liveMatches.length} LIVE
            </Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {liveMatches.map((match) => (
              <MatchCard key={match.id} match={match} showPredictButton={false} />
            ))}
          </div>
        </div>
      )}

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all">
            All Sports
            <Badge variant="secondary" className="ml-2">
              {allMatches.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="football" data-testid="tab-football">
            Football
            {footballMatches.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {footballMatches.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="basketball" data-testid="tab-basketball">
            Basketball
            {basketballMatches.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {basketballMatches.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="tennis" data-testid="tab-tennis">
            Tennis
            {tennisMatches.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {tennisMatches.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">{renderMatches(upcomingMatches || [])}</TabsContent>
        <TabsContent value="football">{renderMatches(footballMatches)}</TabsContent>
        <TabsContent value="basketball">{renderMatches(basketballMatches)}</TabsContent>
        <TabsContent value="tennis">{renderMatches(tennisMatches)}</TabsContent>
      </Tabs>
    </div>
  );
}
