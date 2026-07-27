import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Create a demo user
  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      email: "demo@example.com",
      name: "Demo User",
    },
  });
  console.log("Created user:", user.email);

  // 2. Create an Organization
  const orgId = "org_demo_1";
  const org = await prisma.organization.upsert({
    where: { id: orgId },
    update: {},
    create: {
      id: orgId,
      name: "Acme Research Institute",
      memberships: {
        create: {
          userId: user.id,
          role: "OWNER",
        },
      },
    },
  });
  console.log("Created org:", org.name);

  // 3. Create a Project
  const projectId = "proj_demo_1";
  const project = await prisma.project.upsert({
    where: { id: projectId },
    update: {},
    create: {
      id: projectId,
      name: "COVID-19 Literature Review",
      orgId: org.id,
      memberships: {
        create: {
          userId: user.id,
          role: "OWNER",
        },
      },
    },
  });
  console.log("Created project:", project.name);

  console.log("Seeding finished.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
