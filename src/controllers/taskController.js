import mongoose from "mongoose";

import { Task } from "../models/Task.js";

const normalizeStringArray = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => `${item ?? ""}`.trim())
    .filter(Boolean);
};

const normalizeAttachments = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((entry) => ({
      publicId: `${entry?.publicId ?? ""}`.trim(),
      url: `${entry?.url ?? ""}`.trim(),
      originalName: `${entry?.originalName ?? ""}`.trim(),
      uploadedAt: entry?.uploadedAt || new Date().toISOString(),
    }))
    .filter((entry) => entry.url);
};

const normalizeDescriptionVersions = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((entry) => ({
      versionTitle: `${entry?.versionTitle ?? ""}`.trim(),
      changedOn: entry?.changedOn || null,
      description: `${entry?.description ?? ""}`.trim(),
    }))
    .filter((entry) => entry.versionTitle || entry.changedOn || entry.description);
};

const normalizeDiscussions = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((entry) => ({
      discussedWith: `${entry?.discussedWith ?? ""}`.trim(),
      discussion: `${entry?.discussion ?? ""}`.trim(),
      screenshots: normalizeAttachments(entry?.screenshots),
    }))
    .filter((entry) => entry.discussedWith || entry.discussion || entry.screenshots.length);
};

const normalizeRepos = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((entry) => ({
      repoName: `${entry?.repoName ?? ""}`.trim(),
      purpose: `${entry?.purpose ?? ""}`.trim(),
    }))
    .filter((entry) => entry.repoName || entry.purpose);
};

const normalizeBlockers = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((entry) => ({
      date: entry?.date || null,
      reason: `${entry?.reason ?? ""}`.trim(),
    }))
    .filter((entry) => entry.date || entry.reason);
};

const normalizeProgress = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((entry) => ({
      date: entry?.date || null,
      progress: `${entry?.progress ?? ""}`.trim(),
    }))
    .filter((entry) => entry.date || entry.progress);
};

const buildTaskPayload = (body) => ({
  taskName: `${body.taskName ?? ""}`.trim(),
  detailedDescriptionVersions: normalizeDescriptionVersions(body.detailedDescriptionVersions),
  jiraTicketUrl: `${body.jiraTicketUrl ?? ""}`.trim(),
  discussions: normalizeDiscussions(body.discussions),
  reposWorkedOn: normalizeRepos(body.reposWorkedOn),
  givenDate: body.givenDate || null,
  startedDate: body.startedDate || null,
  expectedDeadline: body.expectedDeadline || null,
  completedOn: body.completedOn || null,
  prReviewDate: body.prReviewDate || null,
  productionDate: body.productionDate || null,
  numberOfDaysNeeded: body.numberOfDaysNeeded ?? null,
  numberOfDaysTaken: body.numberOfDaysTaken ?? null,
  blockers: normalizeBlockers(body.blockers),
  dailyProgress: normalizeProgress(body.dailyProgress),
  appreciatedBy: `${body.appreciatedBy ?? ""}`.trim(),
  appreciationDate: body.appreciationDate || null,
  appreciationDescription: `${body.appreciationDescription ?? ""}`.trim(),
  appreciationScreenshots: normalizeAttachments(body.appreciationScreenshots),
  additionalNotes: `${body.additionalNotes ?? ""}`.trim(),
});

export const createTask = async (request, response, next) => {
  try {
    const payload = buildTaskPayload(request.body);
    payload.userId = request.user._id;

    const task = await Task.create(payload);

    response.status(201).json({ task });
  } catch (error) {
    next(error);
  }
};

export const listTasks = async (request, response, next) => {
  try {
    const { q = "" } = request.query;
    const filter = { userId: request.user._id };

    if (q) {
      filter.$or = [
        { taskName: { $regex: q, $options: "i" } },
        { jiraTicketUrl: { $regex: q, $options: "i" } },
        { "detailedDescriptionVersions.description": { $regex: q, $options: "i" } },
        { "reposWorkedOn.repoName": { $regex: q, $options: "i" } },
      ];
    }

    const tasks = await Task.find(filter).sort({
      completedOn: -1,
      updatedAt: -1,
    });

    response.json({ tasks });
  } catch (error) {
    next(error);
  }
};

const findOwnedTask = async (taskId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    return null;
  }

  return Task.findOne({ _id: taskId, userId });
};

export const getTaskById = async (request, response, next) => {
  try {
    const task = await findOwnedTask(request.params.id, request.user._id);

    if (!task) {
      response.status(404).json({ message: "Task not found" });
      return;
    }

    response.json({ task });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (request, response, next) => {
  try {
    const task = await findOwnedTask(request.params.id, request.user._id);

    if (!task) {
      response.status(404).json({ message: "Task not found" });
      return;
    }

    const payload = buildTaskPayload({
      ...task.toObject(),
      ...request.body,
    });

    Object.assign(task, payload);

    await task.save();

    response.json({ task });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (request, response, next) => {
  try {
    const task = await findOwnedTask(request.params.id, request.user._id);

    if (!task) {
      response.status(404).json({ message: "Task not found" });
      return;
    }

    await task.deleteOne();

    response.json({ message: "Task deleted" });
  } catch (error) {
    next(error);
  }
};
