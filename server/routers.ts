import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  
  // ============ AUTH ROUTES ============
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ============ USER ROUTES ============
  user: router({
    profile: protectedProcedure.query(async ({ ctx }) => {
      const user = await db.getUserById(ctx.user.id);
      return user;
    }),

    updateProfile: protectedProcedure
      .input(
        z.object({
          bio: z.string().optional(),
          location: z.string().optional(),
          avatarUrl: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Update user profile in database
        return { success: true };
      }),

    observations: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserObservations(ctx.user.id);
    }),

    environmentalImpact: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserEnvironmentalImpact(ctx.user.id);
    }),

    favoriteLocations: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserFavoriteLocations(ctx.user.id);
    }),

    notifications: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserNotifications(ctx.user.id);
    }),

    bookmarks: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserBookmarks(ctx.user.id);
    }),
  }),

  // ============ SPECIES ROUTES ============
  species: router({
    search: publicProcedure
      .input(z.object({ query: z.string(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        return db.searchSpecies(input.query, input.limit || 20);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        // Get species by ID
        return null;
      }),

    byConservationStatus: publicProcedure
      .input(z.object({ status: z.string(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        return db.getSpeciesByConservationStatus(input.status, input.limit || 50);
      }),

    byType: publicProcedure
      .input(z.object({ type: z.string(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        return db.getSpeciesByType(input.type, input.limit || 50);
      }),

    create: protectedProcedure
      .input(
        z.object({
          commonName: z.string(),
          scientificName: z.string(),
          conservationStatus: z.string(),
          type: z.string(),
          description: z.string().optional(),
          habitat: z.string().optional(),
          diet: z.string().optional(),
          imageUrl: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return db.createSpecies(input);
      }),
  }),

  // ============ OBSERVATIONS ROUTES ============
  observations: router({
    list: publicProcedure.query(async () => {
      return db.getRecentObservations(50);
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getObservationById(input.id);
      }),

    create: protectedProcedure
      .input(
        z.object({
          title: z.string(),
          description: z.string().optional(),
          imageUrls: z.array(z.string()).optional(),
          latitude: z.number().optional(),
          longitude: z.number().optional(),
          location: z.string().optional(),
          speciesId: z.number().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.createObservation({
          ...input,
          userId: ctx.user.id,
          observationDate: new Date(),
        });
      }),

    addComment: protectedProcedure
      .input(
        z.object({
          observationId: z.number(),
          content: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.createComment({
          observationId: input.observationId,
          userId: ctx.user.id,
          content: input.content,
        });
      }),

    getComments: publicProcedure
      .input(z.object({ observationId: z.number() }))
      .query(async ({ input }) => {
        return db.getObservationComments(input.observationId);
      }),
  }),

  // ============ CLIMATE ROUTES ============
  climate: router({
    getByLocation: publicProcedure
      .input(z.object({ location: z.string() }))
      .query(async ({ input }) => {
        return db.getClimateDataByLocation(input.location, 1);
      }),

    create: protectedProcedure
      .input(
        z.object({
          location: z.string(),
          latitude: z.number(),
          longitude: z.number(),
          temperature: z.number(),
          humidity: z.number().optional(),
          weatherCondition: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return db.createClimateData(input);
      }),
  }),

  // ============ ENVIRONMENTAL IMPACT ROUTES ============
  impact: router({
    getUserImpact: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserEnvironmentalImpact(ctx.user.id);
    }),

    recordImpact: protectedProcedure
      .input(
        z.object({
          carbonFootprint: z.number().optional(),
          waterUsage: z.number().optional(),
          activityType: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.createEnvironmentalImpact({
          ...input,
          userId: ctx.user.id,
          recordedAt: new Date(),
        });
      }),
  }),

  // ============ ARTICLES ROUTES ============
  articles: router({
    list: publicProcedure.query(async () => {
      return db.getPublishedArticles(20);
    }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return db.getArticleBySlug(input.slug);
      }),

    create: protectedProcedure
      .input(
        z.object({
          title: z.string(),
          slug: z.string(),
          content: z.string(),
          category: z.string().optional(),
          featuredImageUrl: z.string().optional(),
          isPublished: z.boolean().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return db.createArticle({
          ...input,
          author: ctx.user.name,
          publishedAt: input.isPublished ? new Date() : null,
        });
      }),
  }),

  // ============ CITIZEN SCIENCE ROUTES ============
  citizenScience: router({
    listProjects: publicProcedure.query(async () => {
      return db.getActiveProjects(20);
    }),

    getUserProjects: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserProjects(ctx.user.id);
    }),

    joinProject: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        return db.createProjectParticipation({
          userId: ctx.user.id,
          projectId: input.projectId,
        });
      }),
  }),

  // ============ NOTIFICATIONS ROUTES ============
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserNotifications(ctx.user.id);
    }),

    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        // Mark notification as read
        return { success: true };
      }),
  }),

  // ============ BOOKMARKS ROUTES ============
  bookmarks: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserBookmarks(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          speciesId: z.number().optional(),
          observationId: z.number().optional(),
          articleId: z.number().optional(),
          bookmarkType: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.createBookmark({
          ...input,
          userId: ctx.user.id,
        });
      }),
  }),

  // ============ COMMUNITY ROUTES ============
  community: router({
    getFollowers: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return db.getUserFollowers(input.userId);
      }),

    getFollowing: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return db.getUserFollowing(input.userId);
      }),

    follow: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (input.userId === ctx.user.id) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot follow yourself" });
        }
        return db.createFollow({
          followerId: ctx.user.id,
          followingId: input.userId,
        });
      }),
  }),

  // ============ WEATHER ALERTS ROUTES ============
  weatherAlerts: router({
    list: publicProcedure.query(async () => {
      return db.getActiveWeatherAlerts();
    }),

    create: protectedProcedure
      .input(
        z.object({
          location: z.string(),
          latitude: z.number(),
          longitude: z.number(),
          alertType: z.string(),
          severity: z.string(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return db.createWeatherAlert({
          ...input,
          isActive: true,
        });
      }),
  }),

  // ============ FAVORITE LOCATIONS ROUTES ============
  favoriteLocations: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserFavoriteLocations(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string(),
          latitude: z.number(),
          longitude: z.number(),
          description: z.string().optional(),
          imageUrl: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return db.createFavoriteLocation({
          ...input,
          userId: ctx.user.id,
        });
      }),
  }),

  // ============ BIODIVERSITY HOTSPOTS ROUTES ============
  hotspots: router({
    list: publicProcedure.query(async () => {
      return db.getBiodiversityHotspots(50);
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getBiodiversityHotspotById(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
