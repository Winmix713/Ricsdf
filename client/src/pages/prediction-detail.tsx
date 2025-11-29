import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { ArrowLeft, Calendar, MapPin, Users, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PredictionForm } from "@/components/prediction-form";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { MatchWithTeams } from "@shared/schema";

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-32" />
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <Skeleton className="h-64" />
          <Skeleton className="h-32" />
        </div>
        <div className="lg:col-span-2">
          <Skeleton className="h-96" />
        </div>
      </div>
    </div>
  );
}

export default function PredictionDetail() {
  const [, params] = useRoute("/predictions/:id");
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const matchId = params?.id;

  const { data: match, isLoading } = useQuery<MatchWithTeams>({
    queryKey: ["/api/matches", matchId],
    enabled: !!matchId,
  });

  const placePrediction = useMutation({
    mutationFn: async ({
      prediction,
      stake,
      odds,
    }: {
      prediction: string;
      stake: number;
      odds: number;
    }) => {
      return apiRequest("POST", "/api/predictions", {
        matchId,
        prediction,
        stake,
        odds,
        potentialWin: stake * odds,
      });
    },
    onSuccess: () => {
      toast({
        title: "Prediction placed!",
        description: "Good luck! Your prediction has been recorded.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/predictions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      navigate("/history");
    },
    onError: () => {
      toast({
        title: "Failed to place prediction",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!match) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Match not found</p>
        <Link href="/predictions">
          <Button variant="outline" className="mt-4">
            Back to Predictions
          </Button>
        </Link>
      </div>
    );
  }

  const formatDateTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleString([], {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6" data-testid="prediction-detail-page">
      <div className="flex items-center gap-4">
        <Link href="/predictions">
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Match Details</h1>
          <p className="text-sm text-muted-foreground">{match.league}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between gap-4 mb-6">
                <Badge variant="secondary">{match.league}</Badge>
                <Badge
                  variant={
                    match.status === "live"
                      ? "destructive"
                      : match.status === "upcoming"
                      ? "default"
                      : "secondary"
                  }
                >
                  {match.status.toUpperCase()}
                </Badge>
              </div>

              <div className="flex items-center justify-center gap-8 py-6">
                <div className="flex flex-col items-center flex-1">
                  <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-3">
                    <span className="text-2xl font-bold">
                      {match.homeTeam.shortName.charAt(0)}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-center">
                    {match.homeTeam.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {match.homeTeam.shortName}
                  </p>
                </div>

                <div className="text-center px-6">
                  {match.status === "completed" || match.status === "live" ? (
                    <div className="flex items-center gap-4">
                      <span className="text-4xl font-bold font-mono">
                        {match.homeScore}
                      </span>
                      <span className="text-2xl text-muted-foreground">-</span>
                      <span className="text-4xl font-bold font-mono">
                        {match.awayScore}
                      </span>
                    </div>
                  ) : (
                    <div className="text-3xl font-bold text-muted-foreground">VS</div>
                  )}
                </div>

                <div className="flex flex-col items-center flex-1">
                  <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-3">
                    <span className="text-2xl font-bold">
                      {match.awayTeam.shortName.charAt(0)}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-center">
                    {match.awayTeam.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {match.awayTeam.shortName}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t">
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground mb-1">Home Win</p>
                  <p className="text-xl font-bold font-mono">{match.homeOdds.toFixed(2)}</p>
                </div>
                {match.drawOdds && (
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <p className="text-sm text-muted-foreground mb-1">Draw</p>
                    <p className="text-xl font-bold font-mono">
                      {match.drawOdds.toFixed(2)}
                    </p>
                  </div>
                )}
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground mb-1">Away Win</p>
                  <p className="text-xl font-bold font-mono">{match.awayOdds.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Match Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{formatDateTime(match.startTime)}</span>
              </div>
              {match.venue && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{match.venue}</span>
                </div>
              )}
              <div className="flex items-center gap-3">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{match.sport}</span>
              </div>
            </CardContent>
          </Card>

          {match.mlPrediction && (
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Brain className="h-5 w-5 text-primary" />
                  AI Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Predicted Outcome</span>
                    <Badge variant="secondary" className="font-mono">
                      {match.mlPrediction}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Confidence Level</span>
                    <span className="font-mono font-medium">
                      {((match.mlConfidence || 0) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${(match.mlConfidence || 0) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Based on historical data, team performance, and advanced statistical
                    models.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-2 lg:sticky lg:top-6 h-fit">
          <PredictionForm
            match={match}
            onSubmit={async (prediction, stake, odds) => {
              await placePrediction.mutateAsync({ prediction, stake, odds });
            }}
            isSubmitting={placePrediction.isPending}
          />
        </div>
      </div>
    </div>
  );
}
