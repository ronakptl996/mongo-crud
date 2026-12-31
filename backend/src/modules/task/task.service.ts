import { ApiError } from "../../utils/ApiError.js";
import { TaskModel, toTaskDto, type TaskDto, type TaskStatus } from "./task.model.js";
import type {
  CreateTaskInput,
  ListTasksQuery,
  UpdateTaskInput,
} from "./task.validation.js";

export interface TaskStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildSort(
  sortBy: NonNullable<ListTasksQuery["sortBy"]> = "createdAt",
  sortOrder: NonNullable<ListTasksQuery["sortOrder"]> = "desc"
): Record<string, 1 | -1> {
  const direction: 1 | -1 = sortOrder === "asc" ? 1 : -1;
  if (sortBy === "dueDate") {
    return { dueDate: direction, createdAt: -1 };
  }
  return { [sortBy]: direction };
}

export async function getTaskStats(): Promise<TaskStats> {
  const grouped = await TaskModel.aggregate<{ _id: TaskStatus; count: number }>([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const stats: TaskStats = {
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  };

  for (const row of grouped) {
    stats.total += row.count;
    if (row._id === "PENDING") stats.pending = row.count;
    if (row._id === "IN_PROGRESS") stats.inProgress = row.count;
    if (row._id === "COMPLETED") stats.completed = row.count;
  }

  return stats;
}

export async function listTasks(
  filters: ListTasksQuery = {}
): Promise<{ tasks: TaskDto[]; stats: TaskStats }> {
  const { search, status, priority, sortBy, sortOrder } = filters;

  const query: Record<string, unknown> = {};

  if (status) {
    query.status = status;
  }

  if (priority) {
    query.priority = priority;
  }

  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    query.$or = [{ title: regex }, { description: regex }];
  }

  const [docs, stats] = await Promise.all([
    TaskModel.find(query).sort(buildSort(sortBy, sortOrder)).exec(),
    getTaskStats(),
  ]);

  return {
    tasks: docs.map(toTaskDto),
    stats,
  };
}

export async function getTaskById(id: string): Promise<TaskDto> {
  const doc = await TaskModel.findById(id).exec();

  if (!doc) {
    throw ApiError.notFound(`Task with ID ${id} not found.`);
  }

  return toTaskDto(doc);
}

export async function createTask(data: CreateTaskInput): Promise<TaskDto> {
  const doc = await TaskModel.create({
    title: data.title,
    description: data.description ?? null,
    status: data.status,
    priority: data.priority,
    dueDate: data.dueDate ?? null,
  });

  return toTaskDto(doc);
}

export async function updateTask(id: string, data: UpdateTaskInput): Promise<TaskDto> {
  const doc = await TaskModel.findByIdAndUpdate(
    id,
    { $set: data },
    { returnDocument: "after", runValidators: true }
  ).exec();

  if (!doc) {
    throw ApiError.notFound(`Task with ID ${id} not found.`);
  }

  return toTaskDto(doc);
}

export async function deleteTask(id: string): Promise<TaskDto> {
  const doc = await TaskModel.findByIdAndDelete(id).exec();

  if (!doc) {
    throw ApiError.notFound(`Task with ID ${id} not found.`);
  }

  return toTaskDto(doc);
}
