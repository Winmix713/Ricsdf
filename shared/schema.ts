import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("user"),
  balance: real("balance").notNull().default(1000),
  totalPredictions: integer("total_predictions").notNull().default(0),
  wonPredictions: integer("won_predictions").notNull().default(0),
  lostPredictions: integer("lost_predictions").notNull().default(0),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Teams table
export const teams = pgTable("teams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  logo: text("logo"),
  league: text("league").notNull(),
  country: text("country").notNull(),
});

export const insertTeamSchema = createInsertSchema(teams).omit({ id: true });
export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type Team = typeof teams.$inferSelect;

// Matches table
export const matches = pgTable("matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  homeTeamId: varchar("home_team_id").notNull(),
  awayTeamId: varchar("away_team_id").notNull(),
  league: text("league").notNull(),
  sport: text("sport").notNull().default("football"),
  status: text("status").notNull().default("upcoming"),
  homeScore: integer("home_score"),
  awayScore: integer("away_score"),
  homeOdds: real("home_odds").notNull(),
  drawOdds: real("draw_odds"),
  awayOdds: real("away_odds").notNull(),
  startTime: text("start_time").notNull(),
  venue: text("venue"),
  mlPrediction: text("ml_prediction"),
  mlConfidence: real("ml_confidence"),
});

export const insertMatchSchema = createInsertSchema(matches).omit({ id: true });
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;

// Predictions table
export const predictions = pgTable("predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  matchId: varchar("match_id").notNull(),
  prediction: text("prediction").notNull(),
  odds: real("odds").notNull(),
  stake: real("stake").notNull(),
  potentialWin: real("potential_win").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: text("created_at").notNull(),
});

export const insertPredictionSchema = createInsertSchema(predictions).omit({ id: true });
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;
export type Prediction = typeof predictions.$inferSelect;

// Extended types for frontend use
export interface MatchWithTeams extends Match {
  homeTeam: Team;
  awayTeam: Team;
}

export interface PredictionWithMatch extends Prediction {
  match: MatchWithTeams;
}

export interface UserStats {
  totalPredictions: number;
  wonPredictions: number;
  lostPredictions: number;
  pendingPredictions: number;
  winRate: number;
  totalProfit: number;
  balance: number;
}

export interface DashboardStats {
  liveMatches: number;
  upcomingMatches: number;
  activePredictions: number;
  todayProfit: number;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  winRate: number;
  totalPredictions: number;
  profit: number;
}
