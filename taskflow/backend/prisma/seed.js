import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

async function main() {
  const passwordHashes = await Promise.all([
    bcrypt.hash("Admin@1234", 10),
    bcrypt.hash("Member@1234", 10),
    bcrypt.hash("Member@1234", 10)
  ]);

  const [admin, alice, bob] = await Promise.all([
    prisma.user.upsert({
      where: { email: "admin@taskflow.com" },
      update: {},
      create: { name: "Admin User", email: "admin@taskflow.com", password: passwordHashes[0], role: "ADMIN" }
    }),
    prisma.user.upsert({
      where: { email: "alice@taskflow.com" },
      update: {},
      create: { name: "Alice", email: "alice@taskflow.com", password: passwordHashes[1], role: "MEMBER" }
    }),
    prisma.user.upsert({
      where: { email: "bob@taskflow.com" },
      update: {},
      create: { name: "Bob", email: "bob@taskflow.com", password: passwordHashes[2], role: "MEMBER" }
    })
  ]);

  await prisma.task.deleteMany({});
  await prisma.projectMember.deleteMany({});
  await prisma.project.deleteMany({});

  const projectData = [
    { name: "Website Revamp", description: "Redesign marketing site" },
    { name: "Mobile App Launch", description: "Prepare MVP release" }
  ];

  for (const projectSeed of projectData) {
    const project = await prisma.project.create({ data: { ...projectSeed, ownerId: admin.id } });

    for (const user of [admin, alice, bob]) {
      await prisma.projectMember.upsert({
        where: { projectId_userId: { projectId: project.id, userId: user.id } },
        update: { role: user.id === admin.id ? "ADMIN" : "MEMBER" },
        create: { projectId: project.id, userId: user.id, role: user.id === admin.id ? "ADMIN" : "MEMBER" }
      });
    }

    const templates = [
      ["Plan sprint goals", "TODO", "HIGH", -2, alice.id],
      ["Design mockups", "IN_PROGRESS", "MEDIUM", 3, bob.id],
      ["Implement API endpoints", "TODO", "HIGH", 5, admin.id],
      ["Run QA checks", "DONE", "LOW", -1, alice.id],
      ["Release candidate build", "IN_PROGRESS", "MEDIUM", 7, bob.id],
      ["Publish changelog", "DONE", "LOW", 1, admin.id]
    ];

    for (const [title, status, priority, dueInDays, assigneeId] of templates) {
      await prisma.task.create({
        data: {
          title: `${project.name}: ${title}`,
          description: `${title} for ${project.name}`,
          status,
          priority,
          dueDate: daysFromNow(dueInDays),
          projectId: project.id,
          assigneeId,
          createdById: admin.id
        }
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Seed completed");
  })
  .catch(async (error) => {
    await prisma.$disconnect();
    console.error(error);
    process.exit(1);
  });
