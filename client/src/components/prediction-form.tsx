import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Brain, Wallet, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MatchWithTeams } from "@shared/schema";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";

interface PredictionFormProps {
  match: MatchWithTeams;
  onSubmit: (prediction: string, stake: number, odds: number) => Promise<void>;
  isSubmitting?: boolean;
}

type PredictionChoice = "home" | "draw" | "away";

export function PredictionForm({ match, onSubmit, isSubmitting }: PredictionFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPrediction, setSelectedPrediction] = useState<PredictionChoice | null>(null);
  const [stake, setStake] = useState<string>("10");

  const getOdds = (choice: PredictionChoice): number => {
    switch (choice) {
      case "home":
        return match.homeOdds;
      case "draw":
        return match.drawOdds || 0;
      case "away":
        return match.awayOdds;
    }
  };

  const potentialWin = selectedPrediction
    ? (parseFloat(stake) || 0) * getOdds(selectedPrediction)
    : 0;

  const handleSubmit = async () => {
    if (!selectedPrediction) {
      toast({
        title: "Select a prediction",
        description: "Please choose a match outcome before placing your prediction.",
        variant: "destructive",
      });
      return;
    }

    const stakeValue = parseFloat(stake);
    if (isNaN(stakeValue) || stakeValue <= 0) {
      toast({
        title: "Invalid stake",
        description: "Please enter a valid stake amount.",
        variant: "destructive",
      });
      return;
    }

    if (user && stakeValue > user.balance) {
      toast({
        title: "Insufficient balance",
        description: "Your stake exceeds your available balance.",
        variant: "destructive",
      });
      return;
    }

    await onSubmit(selectedPrediction, stakeValue, getOdds(selectedPrediction));
  };

  const predictionOptions: { value: PredictionChoice; label: string; team?: string }[] = [
    { value: "home", label: "Home Win", team: match.homeTeam.shortName },
    ...(match.drawOdds ? [{ value: "draw" as PredictionChoice, label: "Draw" }] : []),
    { value: "away", label: "Away Win", team: match.awayTeam.shortName },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          Place Your Prediction
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label>Select Outcome</Label>
          <div className="grid gap-2">
            {predictionOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setSelectedPrediction(option.value)}
                className={cn(
                  "flex items-center justify-between p-4 rounded-lg border transition-all",
                  "hover-elevate active-elevate-2",
                  selectedPrediction === option.value
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border"
                )}
                data-testid={`prediction-option-${option.value}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "h-4 w-4 rounded-full border-2 transition-all",
                      selectedPrediction === option.value
                        ? "border-primary bg-primary"
                        : "border-muted-foreground"
                    )}
                  >
                    {selectedPrediction === option.value && (
                      <div className="h-full w-full rounded-full bg-primary-foreground scale-50" />
                    )}
                  </div>
                  <div className="text-left">
                    <p className="font-medium">{option.label}</p>
                    {option.team && (
                      <p className="text-sm text-muted-foreground">{option.team}</p>
                    )}
                  </div>
                </div>
                <Badge variant="secondary" className="font-mono">
                  {getOdds(option.value).toFixed(2)}
                </Badge>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label htmlFor="stake">Stake Amount</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              $
            </span>
            <Input
              id="stake"
              type="number"
              min="1"
              step="1"
              value={stake}
              onChange={(e) => setStake(e.target.value)}
              className="pl-7 font-mono text-lg"
              placeholder="Enter stake"
              data-testid="input-stake"
            />
          </div>
          {user && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Wallet className="h-4 w-4" />
              <span>Available: ${user.balance.toFixed(2)}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setStake("10")}
            data-testid="button-stake-10"
          >
            $10
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setStake("25")}
            data-testid="button-stake-25"
          >
            $25
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setStake("50")}
            data-testid="button-stake-50"
          >
            $50
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setStake("100")}
            data-testid="button-stake-100"
          >
            $100
          </Button>
        </div>

        <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Selected Odds</span>
            <span className="font-mono font-medium">
              {selectedPrediction ? getOdds(selectedPrediction).toFixed(2) : "-"}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Stake</span>
            <span className="font-mono font-medium">
              ${parseFloat(stake) || 0}
            </span>
          </div>
          <div className="h-px bg-border my-2" />
          <div className="flex items-center justify-between">
            <span className="font-medium">Potential Win</span>
            <span className="text-lg font-bold font-mono text-primary">
              ${potentialWin.toFixed(2)}
            </span>
          </div>
        </div>

        {match.mlPrediction && (
          <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
            <Brain className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <p className="font-medium text-sm">AI Recommendation</p>
              <p className="text-sm text-muted-foreground mt-1">
                Our model predicts <strong>{match.mlPrediction}</strong> with{" "}
                {((match.mlConfidence || 0) * 100).toFixed(0)}% confidence.
              </p>
            </div>
          </div>
        )}

        {!user && (
          <div className="flex items-start gap-3 rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-4">
            <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
            <div>
              <p className="font-medium text-sm">Sign in required</p>
              <p className="text-sm text-muted-foreground mt-1">
                Please sign in to place predictions.
              </p>
            </div>
          </div>
        )}

        <Button
          className="w-full"
          size="lg"
          disabled={!user || !selectedPrediction || isSubmitting}
          onClick={handleSubmit}
          data-testid="button-submit-prediction"
        >
          {isSubmitting ? "Placing Prediction..." : "Confirm Prediction"}
        </Button>
      </CardContent>
    </Card>
  );
}
