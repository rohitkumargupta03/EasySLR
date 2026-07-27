import { createTRPCRouter } from "../trpc";
import { orgRouter } from "./org";
import { projectRouter } from "./project";
import { articleRouter } from "./article";
import { importRouter } from "./import";
import { userRouter } from "./user";

export const appRouter = createTRPCRouter({
  org: orgRouter,
  project: projectRouter,
  article: articleRouter,
  import: importRouter,
  user: userRouter,
});

export type AppRouter = typeof appRouter;
