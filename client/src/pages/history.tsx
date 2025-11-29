import { useQuery } from "@tanstack/react-query";
import { History as HistoryIcon, Filter, CheckCircle2, XCircle, Timer } from "lucide-react";
import { PredictionCard } from "@/components/prediction-card";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import type { PredictionWithMatch } from "@shared/schema";

function HistorySkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-24" />
      </div>
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    </div>
  );
}

export default function History() {
  const { user } = useAuth();

  const { data: predictions, isLoading } = useQuery<PredictionWithMatch[]>({
    queryKey: ["/api/predictions"],
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <HistoryIcon className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Sign in to view history</h2>
        <p className="text-muted-foreground mb-6 max-w-md">
          Track all your predictions and see how you're performing over time.
        </p>
        <Link href="/login">
          <Button data-testid="button-signin-history">Sign In</Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <HistorySkeleton />;
  }

  const allPredictions = predictions || [];
  const wonPredictions = allPredictions.filter((p) => p.status === "won");
  const lostPredictions = allPredictions.filter((p) => p.status === "lost");
  const pendingPredictions = allPredictions.filter((p) => p.status === "pending");

  const totalStake = allPredictions.reduce((sum, p) => sum + p.stake, 0);
  const totalWon = wonPredictions.reduce((sum, p) => sum + p.potentialWin, 0);
  const totalLost = lostPredictions.reduce((sum, p) => sum + p.stake, 0);
  const netProfit = totalWon - totalLost;

  const renderPredictions = (preds: PredictionWithMatch[]) => {
    if (preds.length === 0) {
      return (
        <Card>
          <CardContent className="py-12 text-center">
            <HistoryIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No predictions in this category</p>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        {preds.map((prediction) => (
          <PredictionCard key={prediction.id} prediction={prediction} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6" data-testid="history-page">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <HistoryIcon className="h-6 w-6 text-primary" />
          Prediction History
        </h1>
        <p className="text-muted-foreground">
          Review all your past and current predictions
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Predictions</p>
            <p className="text-2xl font-bold font-mono mt-1">{allPredictions.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Staked</p>
            <p className="text-2xl font-bold font-mono mt-1">${totalStake.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Win Rate</p>
            <p className="text-2xl font-bold font-mono mt-1">
              {allPredictions.length > 0
                ? ((wonPredictions.length / (wonPredictions.length + lostPredictions.length)) * 100 || 0).toFixed(1)
                : 0}
              %
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Net Profit</p>
            <p
              className={`text-2xl font-bold font-mono mt-1 ${
                netProfit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
              }`}
            >
              {netProfit >= 0 ? "+" : ""}${netProfit.toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-history-all">
            All
            <Badge variant="secondary" className="ml-2">
              {allPredictions.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="pending" data-testid="tab-history-pending">
            <Timer className="h-3 w-3 mr-1" />
            Pending
            {pendingPredictions.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {pendingPredictions.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="won" data-testid="tab-history-won">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Won
            {wonPredictions.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {wonPredictions.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="lost" data-testid="tab-history-lost">
            <XCircle className="h-3 w-3 mr-1" />
            Lost
            {lostPredictions.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {lostPredictions.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">{renderPredictions(allPredictions)}</TabsContent>
        <TabsContent value="pending">{renderPredictions(pendingPredictions)}</TabsContent>
        <TabsContent value="won">{renderPredictions(wonPredictions)}</TabsContent>
        <TabsContent value="lost">{renderPredictions(lostPredictions)}</TabsContent>
      </Tabs>
    </div>
  );
}
