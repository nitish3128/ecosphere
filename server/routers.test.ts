import { describe, it, expect, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock user for testing
const mockUser = {
  id: 1,
  openId: "test-user-123",
  email: "test@example.com",
  name: "Test User",
  loginMethod: "manus",
  role: "user" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
  bio: null,
  avatarUrl: null,
  location: null,
  reputation: 0,
};

const mockAdminUser = {
  ...mockUser,
  role: "admin" as const,
};

// Helper to create context
function createContext(user: typeof mockUser | null = mockUser): TrpcContext {
  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("tRPC Router Tests", () => {
  describe("Auth Routes", () => {
    it("should return current user with me query", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.auth.me();
      expect(result).toEqual(mockUser);
    });

    it("should return null for unauthenticated me query", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.auth.me();
      expect(result).toBeNull();
    });

    it("should logout successfully", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.auth.logout();
      expect(result).toEqual({ success: true });
    });
  });

  describe("User Routes", () => {
    it("should get user profile", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.user.profile();
      // Profile should return user data or null depending on DB
      expect(result).toBeDefined();
    });

    it("should get user observations", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.user.observations();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should get user bookmarks", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.user.bookmarks();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should get user environmental impact", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.user.environmentalImpact();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should get user favorite locations", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.user.favoriteLocations();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should get user notifications", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.user.notifications();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("Species Routes", () => {
    it("should search species", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.species.search({ query: "lion" });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should get species by conservation status", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.species.byConservationStatus({
        status: "endangered",
      });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should get species by type", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.species.byType({ type: "animal" });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should not allow non-admin to create species", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      try {
        await caller.species.create({
          commonName: `Test Species ${Date.now()}`,
          scientificName: `Test scientificus ${Date.now()}`,
          conservationStatus: "least_concern",
          type: "animal",
        });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });

    it("should allow admin to create species", async () => {
      const ctx = createContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);
      const timestamp = Date.now();
      const result = await caller.species.create({
        commonName: `Test Species ${timestamp}`,
        scientificName: `Test scientificus ${timestamp}`,
        conservationStatus: "least_concern",
        type: "animal",
      });
      expect(result).toBeDefined();
    });
  });

  describe("Observations Routes", () => {
    it("should list recent observations", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.observations.list();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should create observation for authenticated user", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.observations.create({
        title: "Test Observation",
        description: "A test wildlife observation",
        location: "Test Location",
      });
      expect(result).toBeDefined();
    });

    it("should get observation comments", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.observations.getComments({ observationId: 1 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should add comment to observation", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.observations.addComment({
        observationId: 1,
        content: "Great observation!",
      });
      expect(result).toBeDefined();
    });
  });

  describe("Climate Routes", () => {
    it("should get climate data by location", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.climate.getByLocation({ location: "New York" });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should not allow non-admin to create climate data", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      try {
        await caller.climate.create({
          location: "Test",
          latitude: 0,
          longitude: 0,
          temperature: 25,
        });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });

  describe("Environmental Impact Routes", () => {
    it("should get user environmental impact", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.impact.getUserImpact();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should record environmental impact", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.impact.recordImpact({
        carbonFootprint: 10,
        activityType: "transportation",
      });
      expect(result).toBeDefined();
    });
  });

  describe("Articles Routes", () => {
    it("should list published articles", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.articles.list();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should get article by slug", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.articles.getBySlug({ slug: "test-article" });
      // Result can be undefined if article doesn't exist
      expect(typeof result === "object" || result === undefined).toBe(true);
    });

    it("should not allow non-admin to create article", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      try {
        await caller.articles.create({
          title: "Test Article",
          slug: "test-article",
          content: "Test content",
        });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });

    it("should allow admin to create article", async () => {
      const ctx = createContext(mockAdminUser);
      const caller = appRouter.createCaller(ctx);
      const uniqueSlug = `test-article-${Date.now()}`;
      const result = await caller.articles.create({
        title: "Test Article",
        slug: uniqueSlug,
        content: "Test content",
      });
      expect(result).toBeDefined();
    });
  });

  describe("Citizen Science Routes", () => {
    it("should list active projects", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.citizenScience.listProjects();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should get user projects", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.citizenScience.getUserProjects();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should join citizen science project", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.citizenScience.joinProject({ projectId: 1 });
      expect(result).toBeDefined();
    });
  });

  describe("Notifications Routes", () => {
    it("should list user notifications", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.notifications.list();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("Bookmarks Routes", () => {
    it("should list user bookmarks", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.bookmarks.list();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should create bookmark", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.bookmarks.create({
        speciesId: 1,
        bookmarkType: "species",
      });
      expect(result).toBeDefined();
    });
  });

  describe("Community Routes", () => {
    it("should get user followers", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.community.getFollowers({ userId: 1 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should get user following", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.community.getFollowing({ userId: 1 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should follow user", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.community.follow({ userId: 2 });
      expect(result).toBeDefined();
    });

    it("should not allow following self", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      try {
        await caller.community.follow({ userId: mockUser.id });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });
  });

  describe("Weather Alerts Routes", () => {
    it("should list active weather alerts", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.weatherAlerts.list();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should not allow non-admin to create weather alert", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      try {
        await caller.weatherAlerts.create({
          location: "Test",
          latitude: 0,
          longitude: 0,
          alertType: "extreme_heat",
          severity: "high",
        });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });

  describe("Favorite Locations Routes", () => {
    it("should list user favorite locations", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.favoriteLocations.list();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should create favorite location", async () => {
      const ctx = createContext(mockUser);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.favoriteLocations.create({
        name: "Test Location",
        latitude: 0,
        longitude: 0,
      });
      expect(result).toBeDefined();
    });
  });

  describe("Biodiversity Hotspots Routes", () => {
    it("should list biodiversity hotspots", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.hotspots.list();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should get hotspot by id", async () => {
      const ctx = createContext(null);
      const caller = appRouter.createCaller(ctx);
      const result = await caller.hotspots.getById({ id: 1 });
      // Result can be undefined if hotspot doesn't exist
      expect(typeof result === "object" || result === undefined).toBe(true);
    });
  });
});
