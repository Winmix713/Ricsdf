import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle2, XCircle, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PredictionWithMatch } from "@shared/schema";

interface PredictionCardProps {
  prediction: PredictionWithMatch;
}

export function PredictionCard({ prediction }: PredictionCardProps) {
  const statusConfig: Record<
    string,
    { icon: typeof CheckCircle2; color: string; bgColor: string }
  > = {
    won: {
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-100 dark:bg-emerald-950",
    },
    lost: {
      icon: XCircle,
      color: "text-red-600 dark:text-red-400",
      bgColor: "bg-red-100 dark:bg-red-950",
    },
    pending: {
      icon: Timer,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-100 dark:bg-blue-950",
    },
  };

  const config = statusConfig[prediction.status] || statusConfig.pending;
  const StatusIcon = config.icon;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getPredictionLabel = (pred: string): string => {
    switch (pred) {
      case "home":
        return `${prediction.match.homeTeam.shortName} Win`;
      case "away":
        return `${prediction.match.awayTeam.shortName} Win`;
      case "draw":
        return "Draw";
      default:
        return pred;
    }
  };

  return (
    <Card
      className="hover-elevate overflow-visible"
      data-testid={`prediction-card-${prediction.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className="text-xs">
                {prediction.match.league}
              </Badge>
              <span className="text-xs text-muted-foreground">
                <Clock className="inline h-3 w-3 mr-1" />
                {formatDate(prediction.createdAt)}
              </span>
            </div>

            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-xs font-bold">
                    {prediction.match.homeTeam.shortName.charAt(0)}
                  </span>
                </div>
                <span className="text-sm font-medium">
                  {prediction.match.homeTeam.shortName}
                </span>
              </div>
              <span className="text-sm text-muted-foreground">vs</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                  {prediction.match.awayTeam.shortName}
                </span>
                <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-xs font-bold">
                    {prediction.match.awayTeam.shortName.charAt(0)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Prediction: </span>
                <span className="font-medium">
                  {getPredictionLabel(prediction.prediction)}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Odds: </span>
                <span className="font-mono font-medium">
                  {prediction.odds.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            <Badge className={cn("mb-2", config.bgColor, config.color)}>
              <StatusIcon className="h-3 w-3 mr-1" />
              {prediction.status.toUpperCase()}
            </Badge>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Stake</p>
              <p className="font-mono font-medium">${prediction.stake.toFixed(2)}</p>
            </div>
            <div className="mt-2 space-y-1">
              <p className="text-xs text-muted-foreground">
                {prediction.status === "won" ? "Won" : "Potential"}
              </p>
              <p
                className={cn(
                  "font-mono font-bold",
                  prediction.status === "won" && "text-emerald-600 dark:text-emerald-400",
                  prediction.status === "lost" && "text-red-600 dark:text-red-400"
                )}
              >
                {prediction.status === "lost"
                  ? `-$${prediction.stake.toFixed(2)}`
                  : `$${prediction.potentialWin.toFixed(2)}`}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
