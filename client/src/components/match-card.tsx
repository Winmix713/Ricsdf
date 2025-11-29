import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, MapPin, Brain, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MatchWithTeams } from "@shared/schema";
import { Link } from "wouter";

interface MatchCardProps {
  match: MatchWithTeams;
  showPredictButton?: boolean;
}

export function MatchCard({ match, showPredictButton = true }: MatchCardProps) {
  const statusColors: Record<string, string> = {
    live: "bg-red-500 text-white animate-pulse",
    upcoming: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
    completed: "bg-muted text-muted-foreground",
  };

  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  return (
    <Card
      className="hover-elevate active-elevate-2 overflow-visible"
      data-testid={`match-card-${match.id}`}
    >
      <CardContent className="p-0">
        <div className="p-4">
          <div className="flex items-center justify-between gap-2 mb-4">
            <Badge variant="secondary" className="text-xs">
              {match.league}
            </Badge>
            <Badge className={cn("text-xs", statusColors[match.status])}>
              {match.status === "live" ? "LIVE" : match.status.toUpperCase()}
            </Badge>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col items-center flex-1 min-w-0">
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-2">
                <span className="text-lg font-bold">
                  {match.homeTeam.shortName.charAt(0)}
                </span>
              </div>
              <span className="text-sm font-medium text-center truncate w-full">
                {match.homeTeam.name}
              </span>
              <span className="text-xs text-muted-foreground">
                {match.homeTeam.shortName}
              </span>
            </div>

            <div className="flex flex-col items-center px-4">
              {match.status === "completed" || match.status === "live" ? (
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold font-mono">
                    {match.homeScore}
                  </span>
                  <span className="text-muted-foreground">-</span>
                  <span className="text-2xl font-bold font-mono">
                    {match.awayScore}
                  </span>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-lg font-semibold font-mono">
                    {formatTime(match.startTime)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(match.startTime)}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col items-center flex-1 min-w-0">
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-2">
                <span className="text-lg font-bold">
                  {match.awayTeam.shortName.charAt(0)}
                </span>
              </div>
              <span className="text-sm font-medium text-center truncate w-full">
                {match.awayTeam.name}
              </span>
              <span className="text-xs text-muted-foreground">
                {match.awayTeam.shortName}
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="flex flex-col items-center p-2 rounded-lg bg-muted/50">
              <span className="text-xs text-muted-foreground mb-1">Home</span>
              <span className="font-mono font-semibold text-sm">
                {match.homeOdds.toFixed(2)}
              </span>
            </div>
            {match.drawOdds && (
              <div className="flex flex-col items-center p-2 rounded-lg bg-muted/50">
                <span className="text-xs text-muted-foreground mb-1">Draw</span>
                <span className="font-mono font-semibold text-sm">
                  {match.drawOdds.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex flex-col items-center p-2 rounded-lg bg-muted/50">
              <span className="text-xs text-muted-foreground mb-1">Away</span>
              <span className="font-mono font-semibold text-sm">
                {match.awayOdds.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {match.mlPrediction && (
          <div className="border-t px-4 py-3 bg-accent/30">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium">AI Prediction:</span>
              <Badge variant="secondary" className="text-xs">
                {match.mlPrediction}
              </Badge>
              <span className="text-xs text-muted-foreground ml-auto font-mono">
                {((match.mlConfidence || 0) * 100).toFixed(0)}% confidence
              </span>
            </div>
          </div>
        )}

        {showPredictButton && match.status === "upcoming" && (
          <div className="border-t p-4">
            <Link href={`/predictions/${match.id}`}>
              <Button className="w-full" data-testid={`button-predict-${match.id}`}>
                <TrendingUp className="h-4 w-4 mr-2" />
                Place Prediction
              </Button>
            </Link>
          </div>
        )}

        {(match.venue || match.status === "upcoming") && (
          <div className="border-t px-4 py-2 flex items-center gap-4 text-xs text-muted-foreground">
            {match.venue && (
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                <span>{match.venue}</span>
              </div>
            )}
            {match.status === "upcoming" && (
              <div className="flex items-center gap-1 ml-auto">
                <Clock className="h-3 w-3" />
                <span>Kickoff {formatTime(match.startTime)}</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
