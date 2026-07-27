import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const orgRouter = createTRPCRouter({
  list: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.organization.findMany({
      where: {
        memberships: {
          some: {
            userId: ctx.session.user.id,
          },
        },
      },
    });
  }),
});
