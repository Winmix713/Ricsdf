import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema } from "@shared/schema";
import { z } from "zod";
import type { User } from "@shared/schema";
import { randomBytes } from "crypto";
import bcrypt from "bcrypt";

const BCRYPT_ROUNDS = 10;

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  return bcrypt.compare(password, storedHash);
}

function generateSessionToken(): string {
  return randomBytes(32).toString("hex");
}

const sessionTokens = new Map<string, string>();

function serializeUser(user: User) {
  const { password, ...safeUser } = user;
  return safeUser;
}

const tokenToUserId = new Map<string, string>();

async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"] as string;
  const token = authHeader?.replace("Bearer ", "");
  
  if (!token) {
    return res.status(401).json({ error: "Authentication required - Bearer token missing" });
  }

  const userId = tokenToUserId.get(token);
  if (!userId) {
    return res.status(401).json({ error: "Invalid or expired session token" });
  }

  const user = await storage.getUser(userId);
  if (!user) {
    tokenToUserId.delete(token);
    sessionTokens.delete(userId);
    return res.status(401).json({ error: "User not found" });
  }
  
  (req as any).user = user;
  next();
}

async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"] as string;
  const token = authHeader?.replace("Bearer ", "");
  
  if (!token) {
    return res.status(401).json({ error: "Authentication required - Bearer token missing" });
  }

  const userId = tokenToUserId.get(token);
  if (!userId) {
    return res.status(401).json({ error: "Invalid or expired session token" });
  }

  const user = await storage.getUser(userId);
  if (!user) {
    tokenToUserId.delete(token);
    sessionTokens.delete(userId);
    return res.status(401).json({ error: "User not found" });
  }
  
  if (user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  
  (req as any).user = user;
  next();
}

const registerSchema = insertUserSchema.extend({
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validation = registerSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors[0].message });
      }

      const { username, email, password } = validation.data;

      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already taken" });
      }

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const hashedPassword = await hashPassword(password);
      
      const user = await storage.createUser({ username, email, password: hashedPassword });
      
      const token = generateSessionToken();
      sessionTokens.set(user.id, token);
      tokenToUserId.set(token, user.id);
      
      res.json({ ...serializeUser(user), token });
    } catch (error) {
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const validation = loginSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors[0].message });
      }

      const { username, password } = validation.data;

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const passwordValid = await verifyPassword(password, user.password);
      if (!passwordValid) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const oldToken = sessionTokens.get(user.id);
      if (oldToken) {
        tokenToUserId.delete(oldToken);
      }
      
      const token = generateSessionToken();
      sessionTokens.set(user.id, token);
      tokenToUserId.set(token, user.id);
      
      res.json({ ...serializeUser(user), token });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });
  
  app.post("/api/auth/logout", requireAuth, async (req, res) => {
    try {
      const user = (req as any).user as User;
      const token = sessionTokens.get(user.id);
      if (token) {
        tokenToUserId.delete(token);
      }
      sessionTokens.delete(user.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Logout failed" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  // Match routes
  app.get("/api/matches/:statusOrId", async (req, res) => {
    try {
      const { statusOrId } = req.params;

      if (["live", "upcoming", "completed"].includes(statusOrId)) {
        const matches = await storage.getMatchesByStatus(statusOrId);
        return res.json(matches);
      }

      const match = await storage.getMatchWithTeams(statusOrId);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }
      res.json(match);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch matches" });
    }
  });

  app.get("/api/matches", async (req, res) => {
    try {
      const matches = await storage.getAllMatches();
      res.json(matches);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch matches" });
    }
  });

  // Prediction routes - require authentication
  app.get("/api/predictions", requireAuth, async (req, res) => {
    try {
      const user = (req as any).user as User;
      const predictions = await storage.getPredictionsByUser(user.id);
      res.json(predictions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch predictions" });
    }
  });

  app.get("/api/predictions/recent", requireAuth, async (req, res) => {
    try {
      const user = (req as any).user as User;
      const predictions = await storage.getRecentPredictionsByUser(user.id, 5);
      res.json(predictions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recent predictions" });
    }
  });

  app.post("/api/predictions", requireAuth, async (req, res) => {
    try {
      const user = (req as any).user as User;
      const { matchId, prediction, stake, odds, potentialWin } = req.body;

      if (stake > user.balance) {
        return res.status(400).json({ error: "Insufficient balance" });
      }

      const newPrediction = await storage.createPrediction({
        userId: user.id,
        matchId,
        prediction,
        stake,
        odds,
        potentialWin,
        status: "pending",
        createdAt: new Date().toISOString(),
      });

      await storage.updateUser(user.id, {
        balance: user.balance - stake,
        totalPredictions: user.totalPredictions + 1,
      });

      res.json(newPrediction);
    } catch (error) {
      res.status(500).json({ error: "Failed to create prediction" });
    }
  });

  // User stats - require authentication
  app.get("/api/user/stats", requireAuth, async (req, res) => {
    try {
      const user = (req as any).user as User;
      const stats = await storage.getUserStats(user.id);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user stats" });
    }
  });

  // Leaderboard
  app.get("/api/leaderboard", async (req, res) => {
    try {
      const leaderboard = await storage.getLeaderboard();
      res.json(leaderboard);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  // Admin routes - require admin role
  app.get("/api/admin/stats", requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch admin stats" });
    }
  });

  app.get("/api/admin/users", requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const safeUsers = users.map((user) => serializeUser(user));
      res.json(safeUsers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.patch("/api/admin/users/:id", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { role } = req.body;

      const user = await storage.updateUser(id, { role });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json(serializeUser(user));
    } catch (error) {
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  return httpServer;
}
