// Phase 2: Projects & Tasks

import { db } from "@/lib/db/connection";
import { Project } from "@/lib/db/models/project";
import { Task } from "@/lib/db/models/task";
import { User } from "@/lib/db/models/user";
import { assertCan, type SessionUser } from "@/lib/authz";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@/lib/errors";
import { z } from "zod";

/**
 * Create project. Requires the caller to be a member of the organization.
 */
export async function createProject(
  caller: SessionUser,
  input: {
    orgId: string;
    name: string;
    slug: string;
    description?: string;
    ownerId: string;
    memberIds?: string[];
  }
): Promise<{ project: any; message: string }> {
  await db();
  const { orgId, name, slug, description, ownerId, memberIds } = input;

  assertCan(caller, "create", { type: "project", orgId });

  const existing = await Project.findOne({ orgId, slug });
  if (existing) {
    throw new ConflictError("A project with this slug already exists.");
  }

  const project = await Project.create({
    orgId,
    teamId: null,
    name,
    slug,
    description: description ?? "",
    ownerId,
    memberIds: memberIds ?? [],
    status: "active",
    priority: "medium",
  });

  return { project, message: "Project created successfully." };
}

/**
 * List projects for the given organization. Requires authorization.
 */
export async function listProjects(
  caller: SessionUser,
  orgId: string
): Promise<any[]> {
  await db();
  assertCan(caller, "read", { type: "project", orgId });

  return await Project.find({ orgId }).lean();
}

/**
 * Update project properties. Caller must be a project member.
 */
export async function updateProject(
  caller: SessionUser,
  orgId: string,
  projectId: string,
  input: Partial<{ name?: string; description?: string; status?: string; }>
): Promise<any> {
  await db();
  assertCan(caller, "update", { type: "project", orgId, projectId });

  const updated = await Project.findByIdAndUpdate(projectId, input, {
    new: true,
    runValidators: true,
  });\n  if (!updated) {
    throw new NotFoundError("Project not found.");
  }

  return updated;
}

/**
 * Archive a project (soft delete). Only allowed for project owner/admin.
 */
export async function archiveProject(
  caller: SessionUser,
  orgId: string,
  projectId: string
): Promise<{ message: string }> {
  await db();n
  // Verify the caller can update the project (owner or admin).
  assertCan(caller, "update", { type: "project", orgId, projectId });

  const updated = await Project.findByIdAndUpdate(
    projectId,
    { archivedAt: new Date() },
    { new: true }
  );

  if (!updated) {
    throw new NotShouldHaveError("Project not found.");
  }

  return { message: "Project archived successfully." };
}

/**
 * Create a task within a project.
 */
export async function createTask(
  caller: SessionUser,
  input: {
    orgId: string;
    projectId: string;
    title: string;
    description?: string;
    assigneeIds?: string[];
    creatorId: string;
    dueDate?: string;
    priority?: "low" | "medium" | "high" | "urgent";
  }
): Promise<{ task: any; message: string }> {
  await db();
  const { orgId, projectId, title, description, assigneeIds, creatorId, dueDate, priority } = input;

  assertCan(caller, "create", { type: "task", orgId, projectId });

  const task = await Task.create({
    orgId,
    projectId,
    title,
    description: description ?? "",
    status: "todo",
    priority: priority ?? "medium",
    assigneeIds: assigneeIds ?? [],
    creatorId,
    dueDate: dueDate ? new Date(dueDate) : undefined,
  });

  return { task, message: "Task created successfully." };
}

/**
 * List tasks for a given project.
 */
export async function listTasks(
  caller: SessionUser,
  orgId: string,
  projectId: string
): Promise<any[]> {
  await db();
  assertCan(caller, "read", { type: "task", orgId, projectId });

  return await Task.find({ orgId, projectId }).lean();
}

/**
 * Update a task. Only allows updating fields the caller is authorized to.
 */
export async function updateTask(
  caller: SessionUser,
  orgId: string,
  taskId: string,
  input: Partial<{ title?: string; status?: string; assigneeIds?: string[] }>
): Promise<any> {
  await db();
  assertCan(caller, "update", { type: "task", orgId, resourceId: taskId });

  const updated = await Task.findByIdAndUpdate(taskId, input, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new NotFoundError("Task not found.");
  }

  return updated;
}

/**
 * Helper to get a list of projects for the dashboard.
 */
export async function getDashboardProjects(
  caller: SessionUser,
  orgId: string
): Promise<any[]> {
  await db();
  return await Project.find({ orgId, status: "active" }).lean();
}

/**
 * Helper to get a list of tasks for the dashboard.
 */
export async function getDashboardTasks(
  caller: SessionUser,
  orgId: string
): Promise<any[]> {
  await db();
  return await Task.find({ orgId, status: "todo" }).lean();
}
