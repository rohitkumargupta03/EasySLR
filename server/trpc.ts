import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError, z } from "zod";
import { db } from "./db";
import { authOptions } from "./auth";
import { getServerSession } from "next-auth";

// 1. Context definition
export const createTRPCContext = async (opts: { headers: Headers }) => {
  const session = await getServerSession(authOptions);
  return {
    db,
    session,
    ...opts,
  };
};

// 2. Initialization
const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

export const createCallerFactory = t.createCallerFactory;
export const createTRPCRouter = t.router;

// 3. Middlewares
export const publicProcedure = t.procedure;

const enforceUserIsAuthed = t.middleware(({ ctx, next }) => {
  if (!ctx.session || !ctx.session.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return next({
    ctx: {
      session: { ...ctx.session, user: ctx.session.user },
    },
  });
});

export const protectedProcedure = t.procedure.use(enforceUserIsAuthed);

export const projectProcedure = (minRole: "REVIEWER" | "OWNER" = "REVIEWER") =>
  protectedProcedure
    .input(z.object({ projectId: z.string() }))
    .use(async ({ ctx, input, next }) => {
      const { projectId } = input;


    const membership = await ctx.db.projectMembership.findUnique({
      where: {
        userId_projectId: {
          userId: ctx.session.user.id!,
          projectId,
        },
      },
    });

    if (!membership) {
      throw new TRPCError({ code: "FORBIDDEN", message: "Not a member of this project" });
    }

    if (minRole === "OWNER" && membership.role !== "OWNER") {
      throw new TRPCError({ code: "FORBIDDEN", message: "Insufficient permissions" });
    }

    return next({
      ctx: {
        ...ctx,
        projectMembership: membership,
      },
    });
  });
