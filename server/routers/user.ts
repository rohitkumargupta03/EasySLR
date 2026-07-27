import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";
import { hashSync } from "bcryptjs";

export const userRouter = createTRPCRouter({
  signUp: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        name: z.string().min(2),
        password: z.string().min(6),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existingUser = await ctx.db.user.findUnique({
        where: { email: input.email },
      });

      if (existingUser) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "User already exists with this email",
        });
      }

      // Create user, personal org, and a default project
      const hashedPassword = hashSync(input.password, 10);
      const user = await ctx.db.user.create({
        data: {
          email: input.email,
          name: input.name,
          password: hashedPassword,
          orgMemberships: {
            create: {
              role: "OWNER",
              org: {
                create: {
                  name: "Personal Workspace",
                  projects: {
                    create: {
                      name: "My First Review",
                    },
                  },
                },
              },
            },
          },
        },
        include: {
          orgMemberships: {
            include: {
              org: {
                include: {
                  projects: true,
                },
              },
            },
          },
        },
      });

      // We must add the user as a Project OWNER to the newly created project
      const personalOrg = user.orgMemberships[0].org;
      const firstProject = personalOrg.projects[0];

      await ctx.db.projectMembership.create({
        data: {
          userId: user.id,
          projectId: firstProject.id,
          role: "OWNER",
        },
      });

      return {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      };
    }),
});
