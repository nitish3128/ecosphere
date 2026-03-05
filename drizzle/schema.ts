import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  json,
  longtext,
  float,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with biodiversity platform fields.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "moderator"]).default("user").notNull(),
  bio: text("bio"),
  avatarUrl: text("avatarUrl"),
  location: varchar("location", { length: 255 }),
  totalObservations: int("totalObservations").default(0),
  reputation: int("reputation").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Species database with taxonomy and conservation info
 */
export const species = mysqlTable("species", {
  id: int("id").autoincrement().primaryKey(),
  commonName: varchar("commonName", { length: 255 }).notNull(),
  scientificName: varchar("scientificName", { length: 255 }).notNull().unique(),
  kingdom: varchar("kingdom", { length: 100 }),
  phylum: varchar("phylum", { length: 100 }),
  class: varchar("class", { length: 100 }),
  order: varchar("order", { length: 100 }),
  family: varchar("family", { length: 100 }),
  genus: varchar("genus", { length: 100 }),
  speciesRank: varchar("speciesRank", { length: 100 }),
  conservationStatus: mysqlEnum("conservationStatus", [
    "extinct",
    "extinct_in_wild",
    "critically_endangered",
    "endangered",
    "vulnerable",
    "near_threatened",
    "least_concern",
    "data_deficient",
  ]).default("data_deficient"),
  description: longtext("description"),
  habitat: longtext("habitat"),
  diet: text("diet"),
  lifespan: varchar("lifespan", { length: 100 }),
  predators: text("predators"),
  characteristics: json("characteristics"), // Array of key traits
  nativeRegions: json("nativeRegions"), // Array of geographic regions
  imageUrl: text("imageUrl"),
  thumbnailUrl: text("thumbnailUrl"),
  iucnRedListUrl: text("iucnRedListUrl"),
  type: mysqlEnum("type", ["animal", "plant", "bird", "insect", "amphibian", "reptile", "fish", "other"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Species = typeof species.$inferSelect;
export type InsertSpecies = typeof species.$inferInsert;

/**
 * User observations and wildlife sightings
 */
export const observations = mysqlTable("observations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  speciesId: int("speciesId"),
  title: varchar("title", { length: 255 }).notNull(),
  description: longtext("description"),
  imageUrls: json("imageUrls"), // Array of image URLs
  audioUrl: text("audioUrl"),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  location: varchar("location", { length: 255 }),
  observationDate: timestamp("observationDate"),
  confidence: decimal("confidence", { precision: 3, scale: 2 }), // 0-1 for AI identification
  isVerified: boolean("isVerified").default(false),
  verifiedBy: int("verifiedBy"),
  likes: int("likes").default(0),
  shares: int("shares").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Observation = typeof observations.$inferSelect;
export type InsertObservation = typeof observations.$inferInsert;

/**
 * Climate and weather data
 */
export const climateData = mysqlTable("climateData", {
  id: int("id").autoincrement().primaryKey(),
  location: varchar("location", { length: 255 }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  temperature: decimal("temperature", { precision: 5, scale: 2 }),
  humidity: decimal("humidity", { precision: 5, scale: 2 }),
  windSpeed: decimal("windSpeed", { precision: 5, scale: 2 }),
  pressure: decimal("pressure", { precision: 7, scale: 2 }),
  precipitation: decimal("precipitation", { precision: 5, scale: 2 }),
  weatherCondition: varchar("weatherCondition", { length: 100 }),
  weatherIcon: varchar("weatherIcon", { length: 50 }),
  uvIndex: decimal("uvIndex", { precision: 3, scale: 1 }),
  visibility: decimal("visibility", { precision: 5, scale: 2 }),
  feelsLike: decimal("feelsLike", { precision: 5, scale: 2 }),
  dataSource: varchar("dataSource", { length: 50 }).default("accuweather"),
  recordedAt: timestamp("recordedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ClimateData = typeof climateData.$inferSelect;
export type InsertClimateData = typeof climateData.$inferInsert;

/**
 * Environmental impact tracking
 */
export const environmentalImpact = mysqlTable("environmentalImpact", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  carbonFootprint: decimal("carbonFootprint", { precision: 10, scale: 2 }), // kg CO2
  waterUsage: decimal("waterUsage", { precision: 10, scale: 2 }), // liters
  ecologicalFootprint: decimal("ecologicalFootprint", { precision: 10, scale: 2 }), // hectares
  energyUsage: decimal("energyUsage", { precision: 10, scale: 2 }), // kWh
  wasteGenerated: decimal("wasteGenerated", { precision: 10, scale: 2 }), // kg
  activityType: varchar("activityType", { length: 100 }), // transportation, energy, food, etc.
  activityDetails: json("activityDetails"),
  recordedAt: timestamp("recordedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EnvironmentalImpact = typeof environmentalImpact.$inferSelect;
export type InsertEnvironmentalImpact = typeof environmentalImpact.$inferInsert;

/**
 * Educational content
 */
export const articles = mysqlTable("articles", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  content: longtext("content"),
  excerpt: text("excerpt"),
  author: varchar("author", { length: 255 }),
  category: varchar("category", { length: 100 }),
  tags: json("tags"), // Array of tags
  featuredImageUrl: text("featuredImageUrl"),
  videoUrl: text("videoUrl"),
  isPublished: boolean("isPublished").default(false),
  views: int("views").default(0),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Article = typeof articles.$inferSelect;
export type InsertArticle = typeof articles.$inferInsert;

/**
 * Citizen science projects
 */
export const citizenScienceProjects = mysqlTable("citizenScienceProjects", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: longtext("description"),
  imageUrl: text("imageUrl"),
  objective: text("objective"),
  status: mysqlEnum("status", ["active", "completed", "paused"]).default("active"),
  participantCount: int("participantCount").default(0),
  targetParticipants: int("targetParticipants"),
  startDate: timestamp("startDate"),
  endDate: timestamp("endDate"),
  dataType: varchar("dataType", { length: 100 }), // species, climate, pollution, etc.
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CitizenScienceProject = typeof citizenScienceProjects.$inferSelect;
export type InsertCitizenScienceProject = typeof citizenScienceProjects.$inferInsert;

/**
 * User participation in citizen science projects
 */
export const projectParticipations = mysqlTable("projectParticipations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  projectId: int("projectId").notNull(),
  contributionCount: int("contributionCount").default(0),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProjectParticipation = typeof projectParticipations.$inferSelect;
export type InsertProjectParticipation = typeof projectParticipations.$inferInsert;

/**
 * Notifications
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", [
    "weather_alert",
    "endangered_species",
    "observation_verified",
    "project_update",
    "community_mention",
    "conservation_action",
  ]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message"),
  data: json("data"), // Additional context data
  isRead: boolean("isRead").default(false),
  actionUrl: text("actionUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt"),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Bookmarks and favorites
 */
export const bookmarks = mysqlTable("bookmarks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  speciesId: int("speciesId"),
  observationId: int("observationId"),
  articleId: int("articleId"),
  bookmarkType: mysqlEnum("bookmarkType", ["species", "observation", "article", "location"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Bookmark = typeof bookmarks.$inferSelect;
export type InsertBookmark = typeof bookmarks.$inferInsert;

/**
 * Comments and discussions
 */
export const comments = mysqlTable("comments", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  observationId: int("observationId"),
  articleId: int("articleId"),
  parentCommentId: int("parentCommentId"), // For nested comments
  content: text("content").notNull(),
  likes: int("likes").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Comment = typeof comments.$inferSelect;
export type InsertComment = typeof comments.$inferInsert;

/**
 * User follows/subscriptions
 */
export const follows = mysqlTable("follows", {
  id: int("id").autoincrement().primaryKey(),
  followerId: int("followerId").notNull(),
  followingId: int("followingId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Follow = typeof follows.$inferSelect;
export type InsertFollow = typeof follows.$inferInsert;

/**
 * Weather alerts for specific regions
 */
export const weatherAlerts = mysqlTable("weatherAlerts", {
  id: int("id").autoincrement().primaryKey(),
  location: varchar("location", { length: 255 }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  alertType: varchar("alertType", { length: 100 }).notNull(), // storm, flood, heat, etc.
  severity: mysqlEnum("severity", ["low", "moderate", "high", "extreme"]).notNull(),
  description: text("description"),
  startTime: timestamp("startTime"),
  endTime: timestamp("endTime"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WeatherAlert = typeof weatherAlerts.$inferSelect;
export type InsertWeatherAlert = typeof weatherAlerts.$inferInsert;

/**
 * Favorite locations for users
 */
export const favoriteLocations = mysqlTable("favoriteLocations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  description: text("description"),
  imageUrl: text("imageUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FavoriteLocation = typeof favoriteLocations.$inferSelect;
export type InsertFavoriteLocation = typeof favoriteLocations.$inferInsert;

/**
 * Biodiversity hotspots and protected areas
 */
export const biodiversityHotspots = mysqlTable("biodiversityHotspots", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: longtext("description"),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  speciesDiversity: int("speciesDiversity"), // Number of species
  endemicSpecies: int("endemicSpecies"),
  protectionStatus: varchar("protectionStatus", { length: 100 }),
  area: decimal("area", { precision: 15, scale: 2 }), // Square km
  imageUrl: text("imageUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BiodiversityHotspot = typeof biodiversityHotspots.$inferSelect;
export type InsertBiodiversityHotspot = typeof biodiversityHotspots.$inferInsert;
