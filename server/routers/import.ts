import { z } from "zod";
import { createTRPCRouter, projectProcedure } from "../trpc";
import { parseAndValidateImport } from "../services/importService";

export const importRouter = createTRPCRouter({
  preview: projectProcedure("REVIEWER")
    .input(
      z.object({
        projectId: z.string(),
        fileName: z.string(),
        fileBase64: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      // Decode base64 to Buffer
      const base64Data = input.fileBase64.replace(/^data:.*,/, "");
      const buffer = Buffer.from(base64Data, "base64");

      const report = await parseAndValidateImport(buffer, input.projectId);
      return report;
    }),

  commit: projectProcedure("REVIEWER")
    .input(
      z.object({
        projectId: z.string(),
        fileName: z.string(),
        totalRows: z.number(),
        invalidRows: z.number(),
        duplicateRows: z.number(),
        validRows: z.array(
          z.object({
            pmid: z.string().nullable(),
            title: z.string(),
            authors: z.string().nullable(),
            citation: z.string().nullable(),
            firstAuthor: z.string().nullable(),
            journal: z.string().nullable(),
            publicationYear: z.number().nullable(),
            createDate: z.date().nullable().or(z.string().nullable().transform((str) => str ? new Date(str) : null)),
            pmcid: z.string().nullable(),
            nihmsId: z.string().nullable(),
            doi: z.string().nullable(),
          })
        ),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Use a transaction
      return ctx.db.$transaction(async (tx) => {
        const batch = await tx.importBatch.create({
          data: {
            projectId: input.projectId,
            fileName: input.fileName,
            totalRows: input.totalRows,
            validRows: input.validRows.length,
            invalidRows: input.invalidRows,
            duplicateRows: input.duplicateRows,
          },
        });

        if (input.validRows.length > 0) {
          await tx.article.createMany({
            data: input.validRows.map((row) => ({
              ...row,
              projectId: input.projectId,
              importBatchId: batch.id,
            })),
          });
        }
        return batch;
      });
    }),
});
