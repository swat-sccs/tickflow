"use server";

import { prisma } from "@/lib/prisma";
import { LIMITS } from "@/lib/limits";
import {
  type ActionResult,
  ValidationError,
  isPriority,
  isStatus,
  optionalText,
  parseDate,
  parseIcon,
  parseId,
  parseIds,
  parseSlug,
  requiredText,
} from "@/lib/validation";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";

// Server actions are public POST endpoints: every argument is untrusted and
// is validated here, not in the forms that call them.

function failure(error: unknown, fallback: string): ActionResult {
  if (error instanceof ValidationError) return { ok: false, error: error.message };
  console.error(error);
  return { ok: false, error: fallback };
}

/** Keeps only ids of users that exist. */
async function existingUserIds(ids: number[]): Promise<number[]> {
  if (ids.length === 0) return [];
  const users = await prisma.user.findMany({
    where: { id: { in: ids } },
    select: { id: true },
  });
  return users.map((u) => u.id);
}

export async function createTask(formData: FormData): Promise<ActionResult> {
  try {
    const title = requiredText(formData, "title", "Title", LIMITS.taskTitle);
    const description = optionalText(
      formData,
      "description",
      "Description",
      LIMITS.taskDescription,
    );
    const priority = formData.get("priority");
    if (!isPriority(priority)) throw new ValidationError("Priority is invalid.");
    const status = formData.get("status");
    if (!isStatus(status)) throw new ValidationError("Status is invalid.");
    const projectId = parseId(formData.get("projectId"));
    if (!projectId) throw new ValidationError("Choose a project.");
    const dueDate = parseDate(formData.get("dueDate"));

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });
    if (!project) throw new ValidationError("That project no longer exists.");
    const assigneeIds = await existingUserIds(
      parseIds(formData.getAll("assigneeIds")),
    );

    const task = await prisma.task.create({
      data: {
        title,
        description: description || null,
        priority,
        status,
        projectId,
        dueDate,
        assignees: { create: assigneeIds.map((userId) => ({ userId })) },
      },
      select: { id: true },
    });
    revalidatePath("/", "layout");
    return { ok: true, id: task.id };
  } catch (error) {
    return failure(error, "Could not create the ticket. Please try again.");
  }
}

export async function updateTaskStatus(
  taskId: number,
  status: string,
): Promise<ActionResult> {
  const id = parseId(taskId);
  if (!id || !isStatus(status)) return { ok: false, error: "Invalid request." };
  try {
    await prisma.task.update({ where: { id }, data: { status } });
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return { ok: false, error: "That ticket no longer exists." };
    }
    return failure(error, "Could not update the status. Please try again.");
  }
}

export async function createProject(formData: FormData): Promise<ActionResult> {
  try {
    const slug = parseSlug(formData);
    const title = requiredText(formData, "title", "Title", LIMITS.projectTitle);
    const description = optionalText(
      formData,
      "description",
      "Description",
      LIMITS.projectDescription,
    );
    const icon = parseIcon(formData.get("icon"));
    const memberIds = await existingUserIds(
      parseIds(formData.getAll("memberIds")),
    );

    const project = await prisma.project.create({
      data: {
        slug,
        title,
        description,
        icon,
        members: {
          create: memberIds.map((userId) => ({ userId, role: "member" })),
        },
      },
      select: { id: true },
    });
    revalidatePath("/", "layout");
    return { ok: true, id: project.id };
  } catch (error) {
    return failure(error, "Could not create the project. Please try again.");
  }
}
