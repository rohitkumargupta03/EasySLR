import { z } from "zod";
import { createTRPCRouter, projectProcedure } from "../trpc";

export const articleRouter = createTRPCRouter({
  list: projectProcedure("REVIEWER")
    .input(
      z.object({
        projectId: z.string(),
        search: z.string().optional(),
        status: z.string().optional(),
        page: z.number().min(1).default(1),
        pageSize: z.number().min(1).default(25),
        sortBy: z.string().optional(),
        sortDir: z.enum(["asc", "desc"]).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { projectId, search, status, page, pageSize, sortBy, sortDir } = input;
      const skip = (page - 1) * pageSize;

      const where: any = { projectId };
      if (search) {
        where.OR = [
          { title: { contains: search } },
          { authors: { contains: search } },
        ];
      }
      if (status) {
        where.review = { status };
      }

      const orderBy: any = {};
      if (sortBy && sortDir) {
        if (sortBy === "status") {
           orderBy.review = { status: sortDir };
        } else {
           orderBy[sortBy] = sortDir;
        }
      } else {
        orderBy.createdAt = "desc";
      }

      const [totalCount, items] = await Promise.all([
        ctx.db.article.count({ where }),
        ctx.db.article.findMany({
          where,
          include: { review: true },
          skip,
          take: pageSize,
          orderBy,
        }),
      ]);

      return {
        items,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize),
      };
    }),

  updateReview: projectProcedure("REVIEWER")
    .input(
      z.object({
        projectId: z.string(),
        articleId: z.string(),
        status: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.articleReview.upsert({
        where: { articleId: input.articleId },
        create: {
          articleId: input.articleId,
          status: input.status ?? "UNREVIEWED",
          notes: input.notes,
          reviewerId: ctx.session.user.id,
        },
        update: {
          ...(input.status !== undefined && { status: input.status }),
          ...(input.notes !== undefined && { notes: input.notes }),
          reviewerId: ctx.session.user.id,
        },
      });
    }),
});
