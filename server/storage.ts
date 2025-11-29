import {
  type User,
  type InsertUser,
  type Team,
  type InsertTeam,
  type Match,
  type InsertMatch,
  type Prediction,
  type InsertPrediction,
  type MatchWithTeams,
  type PredictionWithMatch,
  type DashboardStats,
  type UserStats,
  type LeaderboardEntry,
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";

function hashPasswordForSeedSync(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;

  getTeam(id: string): Promise<Team | undefined>;
  createTeam(team: InsertTeam): Promise<Team>;
  getAllTeams(): Promise<Team[]>;

  getMatch(id: string): Promise<Match | undefined>;
  getMatchWithTeams(id: string): Promise<MatchWithTeams | undefined>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatch(id: string, updates: Partial<Match>): Promise<Match | undefined>;
  getMatchesByStatus(status: string): Promise<MatchWithTeams[]>;
  getAllMatches(): Promise<MatchWithTeams[]>;

  getPrediction(id: string): Promise<Prediction | undefined>;
  createPrediction(prediction: InsertPrediction): Promise<Prediction>;
  updatePrediction(id: string, updates: Partial<Prediction>): Promise<Prediction | undefined>;
  getPredictionsByUser(userId: string): Promise<PredictionWithMatch[]>;
  getRecentPredictionsByUser(userId: string, limit: number): Promise<PredictionWithMatch[]>;

  getDashboardStats(): Promise<DashboardStats>;
  getUserStats(userId: string): Promise<UserStats>;
  getLeaderboard(): Promise<LeaderboardEntry[]>;
  getAdminStats(): Promise<{
    totalUsers: number;
    totalPredictions: number;
    totalRevenue: number;
    activeMatches: number;
    newUsersToday: number;
    predictionsToday: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private teams: Map<string, Team>;
  private matches: Map<string, Match>;
  private predictions: Map<string, Prediction>;

  constructor() {
    this.users = new Map();
    this.teams = new Map();
    this.matches = new Map();
    this.predictions = new Map();
    this.seedData();
  }

  private seedData() {
    const demoUsers: User[] = [
      {
        id: "user-1",
        username: "user1",
        password: hashPasswordForSeedSync("password123"),
        email: "user1@example.com",
        role: "user",
        balance: 1250.5,
        totalPredictions: 45,
        wonPredictions: 28,
        lostPredictions: 17,
      },
      {
        id: "admin-1",
        username: "admin",
        password: hashPasswordForSeedSync("admin123"),
        email: "admin@winmix.com",
        role: "admin",
        balance: 5000,
        totalPredictions: 120,
        wonPredictions: 78,
        lostPredictions: 42,
      },
      {
        id: "user-2",
        username: "predictor_pro",
        password: hashPasswordForSeedSync("password123"),
        email: "pro@example.com",
        role: "user",
        balance: 3200,
        totalPredictions: 89,
        wonPredictions: 62,
        lostPredictions: 27,
      },
      {
        id: "user-3",
        username: "sportsmaster",
        password: hashPasswordForSeedSync("password123"),
        email: "sports@example.com",
        role: "user",
        balance: 890,
        totalPredictions: 34,
        wonPredictions: 15,
        lostPredictions: 19,
      },
    ];

    demoUsers.forEach((user) => this.users.set(user.id, user));

    const teams: Team[] = [
      { id: "team-1", name: "Manchester United", shortName: "MUN", logo: null, league: "Premier League", country: "England" },
      { id: "team-2", name: "Liverpool", shortName: "LIV", logo: null, league: "Premier League", country: "England" },
      { id: "team-3", name: "Real Madrid", shortName: "RMA", logo: null, league: "La Liga", country: "Spain" },
      { id: "team-4", name: "Barcelona", shortName: "BAR", logo: null, league: "La Liga", country: "Spain" },
      { id: "team-5", name: "Bayern Munich", shortName: "BAY", logo: null, league: "Bundesliga", country: "Germany" },
      { id: "team-6", name: "Borussia Dortmund", shortName: "BVB", logo: null, league: "Bundesliga", country: "Germany" },
      { id: "team-7", name: "Juventus", shortName: "JUV", logo: null, league: "Serie A", country: "Italy" },
      { id: "team-8", name: "AC Milan", shortName: "MIL", logo: null, league: "Serie A", country: "Italy" },
      { id: "team-9", name: "Paris Saint-Germain", shortName: "PSG", logo: null, league: "Ligue 1", country: "France" },
      { id: "team-10", name: "Lyon", shortName: "LYO", logo: null, league: "Ligue 1", country: "France" },
      { id: "team-11", name: "LA Lakers", shortName: "LAL", logo: null, league: "NBA", country: "USA" },
      { id: "team-12", name: "Golden State Warriors", shortName: "GSW", logo: null, league: "NBA", country: "USA" },
    ];

    teams.forEach((team) => this.teams.set(team.id, team));

    const now = new Date();
    const matches: Match[] = [
      {
        id: "match-1",
        homeTeamId: "team-1",
        awayTeamId: "team-2",
        league: "Premier League",
        sport: "football",
        status: "live",
        homeScore: 2,
        awayScore: 1,
        homeOdds: 2.1,
        drawOdds: 3.4,
        awayOdds: 2.8,
        startTime: new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
        venue: "Old Trafford",
        mlPrediction: "home",
        mlConfidence: 0.72,
      },
      {
        id: "match-2",
        homeTeamId: "team-3",
        awayTeamId: "team-4",
        league: "La Liga",
        sport: "football",
        status: "upcoming",
        homeScore: null,
        awayScore: null,
        homeOdds: 1.85,
        drawOdds: 3.6,
        awayOdds: 4.2,
        startTime: new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString(),
        venue: "Santiago Bernabeu",
        mlPrediction: "home",
        mlConfidence: 0.68,
      },
      {
        id: "match-3",
        homeTeamId: "team-5",
        awayTeamId: "team-6",
        league: "Bundesliga",
        sport: "football",
        status: "upcoming",
        homeScore: null,
        awayScore: null,
        homeOdds: 1.55,
        drawOdds: 4.2,
        awayOdds: 5.5,
        startTime: new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString(),
        venue: "Allianz Arena",
        mlPrediction: "home",
        mlConfidence: 0.81,
      },
      {
        id: "match-4",
        homeTeamId: "team-7",
        awayTeamId: "team-8",
        league: "Serie A",
        sport: "football",
        status: "upcoming",
        homeScore: null,
        awayScore: null,
        homeOdds: 2.3,
        drawOdds: 3.2,
        awayOdds: 2.9,
        startTime: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
        venue: "Allianz Stadium",
        mlPrediction: "draw",
        mlConfidence: 0.45,
      },
      {
        id: "match-5",
        homeTeamId: "team-9",
        awayTeamId: "team-10",
        league: "Ligue 1",
        sport: "football",
        status: "upcoming",
        homeScore: null,
        awayScore: null,
        homeOdds: 1.35,
        drawOdds: 5.0,
        awayOdds: 8.0,
        startTime: new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString(),
        venue: "Parc des Princes",
        mlPrediction: "home",
        mlConfidence: 0.89,
      },
      {
        id: "match-6",
        homeTeamId: "team-11",
        awayTeamId: "team-12",
        league: "NBA",
        sport: "basketball",
        status: "upcoming",
        homeScore: null,
        awayScore: null,
        homeOdds: 1.95,
        drawOdds: null,
        awayOdds: 1.85,
        startTime: new Date(now.getTime() + 8 * 60 * 60 * 1000).toISOString(),
        venue: "Crypto.com Arena",
        mlPrediction: "away",
        mlConfidence: 0.55,
      },
      {
        id: "match-7",
        homeTeamId: "team-2",
        awayTeamId: "team-1",
        league: "Premier League",
        sport: "football",
        status: "completed",
        homeScore: 3,
        awayScore: 2,
        homeOdds: 1.9,
        drawOdds: 3.5,
        awayOdds: 3.8,
        startTime: new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString(),
        venue: "Anfield",
        mlPrediction: "home",
        mlConfidence: 0.65,
      },
    ];

    matches.forEach((match) => this.matches.set(match.id, match));

    const predictions: Prediction[] = [
      {
        id: "pred-1",
        userId: "user-1",
        matchId: "match-7",
        prediction: "home",
        odds: 1.9,
        stake: 50,
        potentialWin: 95,
        status: "won",
        createdAt: new Date(now.getTime() - 50 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "pred-2",
        userId: "user-1",
        matchId: "match-1",
        prediction: "home",
        odds: 2.1,
        stake: 25,
        potentialWin: 52.5,
        status: "pending",
        createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
      },
    ];

    predictions.forEach((pred) => this.predictions.set(pred.id, pred));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username.toLowerCase() === username.toLowerCase()
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === email.toLowerCase()
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      role: "user",
      balance: 1000,
      totalPredictions: 0,
      wonPredictions: 0,
      lostPredictions: 0,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getTeam(id: string): Promise<Team | undefined> {
    return this.teams.get(id);
  }

  async createTeam(insertTeam: InsertTeam): Promise<Team> {
    const id = randomUUID();
    const team: Team = { ...insertTeam, id };
    this.teams.set(id, team);
    return team;
  }

  async getAllTeams(): Promise<Team[]> {
    return Array.from(this.teams.values());
  }

  async getMatch(id: string): Promise<Match | undefined> {
    return this.matches.get(id);
  }

  async getMatchWithTeams(id: string): Promise<MatchWithTeams | undefined> {
    const match = this.matches.get(id);
    if (!match) return undefined;

    const homeTeam = this.teams.get(match.homeTeamId);
    const awayTeam = this.teams.get(match.awayTeamId);
    if (!homeTeam || !awayTeam) return undefined;

    return { ...match, homeTeam, awayTeam };
  }

  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const id = randomUUID();
    const match: Match = { ...insertMatch, id };
    this.matches.set(id, match);
    return match;
  }

  async updateMatch(id: string, updates: Partial<Match>): Promise<Match | undefined> {
    const match = this.matches.get(id);
    if (!match) return undefined;
    const updated = { ...match, ...updates };
    this.matches.set(id, updated);
    return updated;
  }

  async getMatchesByStatus(status: string): Promise<MatchWithTeams[]> {
    const matches = Array.from(this.matches.values()).filter(
      (m) => m.status === status
    );
    return Promise.all(
      matches.map(async (match) => {
        const homeTeam = this.teams.get(match.homeTeamId)!;
        const awayTeam = this.teams.get(match.awayTeamId)!;
        return { ...match, homeTeam, awayTeam };
      })
    );
  }

  async getAllMatches(): Promise<MatchWithTeams[]> {
    const matches = Array.from(this.matches.values());
    return Promise.all(
      matches.map(async (match) => {
        const homeTeam = this.teams.get(match.homeTeamId)!;
        const awayTeam = this.teams.get(match.awayTeamId)!;
        return { ...match, homeTeam, awayTeam };
      })
    );
  }

  async getPrediction(id: string): Promise<Prediction | undefined> {
    return this.predictions.get(id);
  }

  async createPrediction(insertPrediction: InsertPrediction): Promise<Prediction> {
    const id = randomUUID();
    const prediction: Prediction = { ...insertPrediction, id };
    this.predictions.set(id, prediction);
    return prediction;
  }

  async updatePrediction(
    id: string,
    updates: Partial<Prediction>
  ): Promise<Prediction | undefined> {
    const prediction = this.predictions.get(id);
    if (!prediction) return undefined;
    const updated = { ...prediction, ...updates };
    this.predictions.set(id, updated);
    return updated;
  }

  async getPredictionsByUser(userId: string): Promise<PredictionWithMatch[]> {
    const predictions = Array.from(this.predictions.values()).filter(
      (p) => p.userId === userId
    );
    return Promise.all(
      predictions.map(async (pred) => {
        const match = await this.getMatchWithTeams(pred.matchId);
        return { ...pred, match: match! };
      })
    );
  }

  async getRecentPredictionsByUser(
    userId: string,
    limit: number
  ): Promise<PredictionWithMatch[]> {
    const predictions = Array.from(this.predictions.values())
      .filter((p) => p.userId === userId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, limit);

    return Promise.all(
      predictions.map(async (pred) => {
        const match = await this.getMatchWithTeams(pred.matchId);
        return { ...pred, match: match! };
      })
    );
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const matches = Array.from(this.matches.values());
    const predictions = Array.from(this.predictions.values());

    return {
      liveMatches: matches.filter((m) => m.status === "live").length,
      upcomingMatches: matches.filter((m) => m.status === "upcoming").length,
      activePredictions: predictions.filter((p) => p.status === "pending").length,
      todayProfit: 125.5,
    };
  }

  async getUserStats(userId: string): Promise<UserStats> {
    const user = await this.getUser(userId);
    const predictions = Array.from(this.predictions.values()).filter(
      (p) => p.userId === userId
    );

    const wonPredictions = predictions.filter((p) => p.status === "won");
    const lostPredictions = predictions.filter((p) => p.status === "lost");
    const pendingPredictions = predictions.filter((p) => p.status === "pending");

    const totalProfit =
      wonPredictions.reduce((sum, p) => sum + p.potentialWin, 0) -
      lostPredictions.reduce((sum, p) => sum + p.stake, 0);

    return {
      totalPredictions: predictions.length,
      wonPredictions: wonPredictions.length,
      lostPredictions: lostPredictions.length,
      pendingPredictions: pendingPredictions.length,
      winRate:
        predictions.length > 0
          ? (wonPredictions.length / (wonPredictions.length + lostPredictions.length)) * 100
          : 0,
      totalProfit,
      balance: user?.balance || 0,
    };
  }

  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    const users = Array.from(this.users.values());
    const entries: LeaderboardEntry[] = users
      .map((user) => {
        const predictions = Array.from(this.predictions.values()).filter(
          (p) => p.userId === user.id
        );
        const won = predictions.filter((p) => p.status === "won");
        const lost = predictions.filter((p) => p.status === "lost");
        const totalCompleted = won.length + lost.length;

        const profit =
          won.reduce((sum, p) => sum + p.potentialWin, 0) -
          lost.reduce((sum, p) => sum + p.stake, 0);

        return {
          rank: 0,
          userId: user.id,
          username: user.username,
          winRate: totalCompleted > 0 ? (won.length / totalCompleted) * 100 : 0,
          totalPredictions: predictions.length,
          profit,
        };
      })
      .filter((e) => e.totalPredictions > 0)
      .sort((a, b) => b.winRate - a.winRate || b.profit - a.profit);

    return entries.map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }));
  }

  async getAdminStats(): Promise<{
    totalUsers: number;
    totalPredictions: number;
    totalRevenue: number;
    activeMatches: number;
    newUsersToday: number;
    predictionsToday: number;
  }> {
    const predictions = Array.from(this.predictions.values());
    const matches = Array.from(this.matches.values());

    return {
      totalUsers: this.users.size,
      totalPredictions: predictions.length,
      totalRevenue: predictions.reduce((sum, p) => sum + p.stake, 0),
      activeMatches: matches.filter(
        (m) => m.status === "live" || m.status === "upcoming"
      ).length,
      newUsersToday: 3,
      predictionsToday: 12,
    };
  }
}

export const storage = new MemStorage();
