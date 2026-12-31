import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { TaskModel, type ITask } from "../modules/task/task.model.js";

const sampleTasks: Omit<ITask, "createdAt" | "updatedAt">[] = [
  {
    title: "Design MongoDB schema with Mongoose",
    description: "Define schema fields, enums, indexes, and timestamps for the CRUD app.",
    status: "COMPLETED",
    priority: "HIGH",
    dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Build modular Express API",
    description: "Organize routes, controllers, services, and Zod validation into feature modules.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Connect React frontend to REST API",
    description: "Use a reusable API client and custom hooks for clean state management.",
    status: "PENDING",
    priority: "MEDIUM",
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
  },
  {
    title: "Test search, filters, and edge cases",
    description: "Verify empty states, validation errors, delete confirmation, and ObjectId checks.",
    status: "PENDING",
    priority: "LOW",
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  },
];

async function seed(): Promise<void> {
  await connectDatabase();

  const existingCount = await TaskModel.countDocuments();
  if (existingCount > 0) {
    console.log(`Database already has ${existingCount} task(s). Skipping seed.`);
    return;
  }

  await TaskModel.insertMany(sampleTasks);
  console.log(`Seeded ${sampleTasks.length} sample tasks.`);
}

seed()
  .catch((error: unknown) => {
    console.error("Failed to seed database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectDatabase();
  });
