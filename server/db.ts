import { eq, and, desc, asc, like, inArray, or as drizzleOr } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  species,
  observations,
  climateData,
  environmentalImpact,
  articles,
  citizenScienceProjects,
  projectParticipations,
  notifications,
  bookmarks,
  comments,
  follows,
  weatherAlerts,
  favoriteLocations,
  biodiversityHotspots,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USER QUERIES ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "bio", "avatarUrl", "location"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ SPECIES QUERIES ============

export async function getSpeciesByScientificName(scientificName: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(species)
    .where(eq(species.scientificName, scientificName))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function searchSpecies(query: string, limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(species)
    .where(
      drizzleOr(
        like(species.commonName, `%${query}%`),
        like(species.scientificName, `%${query}%`)
      )
    )
    .limit(limit);
}



export async function getSpeciesByConservationStatus(status: any, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(species)
    .where(eq(species.conservationStatus, status as any))
    .limit(limit);
}

export async function getSpeciesByType(type: any, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(species)
    .where(eq(species.type, type as any))
    .limit(limit);
}

export async function createSpecies(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(species).values(data);
  return result;
}

// ============ OBSERVATION QUERIES ============

export async function getUserObservations(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(observations)
    .where(eq(observations.userId, userId))
    .orderBy(desc(observations.createdAt))
    .limit(limit);
}

export async function getObservationById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(observations)
    .where(eq(observations.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createObservation(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(observations).values(data);
  return result;
}

export async function getRecentObservations(limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(observations)
    .orderBy(desc(observations.createdAt))
    .limit(limit);
}

// ============ CLIMATE DATA QUERIES ============

export async function getClimateDataByLocation(location: string, limit = 1) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(climateData)
    .where(eq(climateData.location, location))
    .orderBy(desc(climateData.createdAt))
    .limit(limit);
}

export async function createClimateData(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(climateData).values(data);
  return result;
}

// ============ ENVIRONMENTAL IMPACT QUERIES ============

export async function getUserEnvironmentalImpact(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(environmentalImpact)
    .where(eq(environmentalImpact.userId, userId))
    .orderBy(desc(environmentalImpact.createdAt));
}

export async function createEnvironmentalImpact(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(environmentalImpact).values(data);
  return result;
}

// ============ ARTICLE QUERIES ============

export async function getPublishedArticles(limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(articles)
    .where(eq(articles.isPublished, true))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
}

export async function getArticleBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(articles)
    .where(eq(articles.slug, slug))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createArticle(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(articles).values(data);
  return result;
}

// ============ CITIZEN SCIENCE QUERIES ============

export async function getActiveProjects(limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(citizenScienceProjects)
    .where(eq(citizenScienceProjects.status, "active"))
    .limit(limit);
}

export async function getUserProjects(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(projectParticipations)
    .where(eq(projectParticipations.userId, userId));
}

export async function createProjectParticipation(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(projectParticipations).values(data);
  return result;
}

// ============ NOTIFICATION QUERIES ============

export async function getUserNotifications(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function createNotification(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(notifications).values(data);
  return result;
}

// ============ BOOKMARK QUERIES ============

export async function getUserBookmarks(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(bookmarks)
    .where(eq(bookmarks.userId, userId))
    .orderBy(desc(bookmarks.createdAt))
    .limit(limit);
}

export async function createBookmark(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(bookmarks).values(data);
  return result;
}

// ============ COMMENT QUERIES ============

export async function getObservationComments(observationId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(comments)
    .where(eq(comments.observationId, observationId))
    .orderBy(desc(comments.createdAt));
}

export async function createComment(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(comments).values(data);
  return result;
}

// ============ FOLLOW QUERIES ============

export async function getUserFollowers(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(follows)
    .where(eq(follows.followingId, userId));
}

export async function getUserFollowing(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(follows)
    .where(eq(follows.followerId, userId));
}

export async function createFollow(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(follows).values(data);
  return result;
}

// ============ WEATHER ALERT QUERIES ============

export async function getActiveWeatherAlerts(limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(weatherAlerts)
    .where(eq(weatherAlerts.isActive, true))
    .limit(limit);
}

export async function createWeatherAlert(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(weatherAlerts).values(data);
  return result;
}

// ============ FAVORITE LOCATION QUERIES ============

export async function getUserFavoriteLocations(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(favoriteLocations)
    .where(eq(favoriteLocations.userId, userId))
    .orderBy(desc(favoriteLocations.createdAt));
}

export async function createFavoriteLocation(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(favoriteLocations).values(data);
  return result;
}

// ============ BIODIVERSITY HOTSPOT QUERIES ============

export async function getBiodiversityHotspots(limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(biodiversityHotspots)
    .orderBy(desc(biodiversityHotspots.speciesDiversity))
    .limit(limit);
}

export async function getBiodiversityHotspotById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(biodiversityHotspots)
    .where(eq(biodiversityHotspots.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}


