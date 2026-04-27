import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    publicId: { type: String, default: "" },
    url: { type: String, required: true },
    originalName: { type: String, default: "" },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const descriptionVersionSchema = new mongoose.Schema(
  {
    versionTitle: { type: String, default: "", trim: true },
    changedOn: { type: Date, default: null },
    description: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const discussionSchema = new mongoose.Schema(
  {
    discussedWith: { type: String, default: "", trim: true },
    discussion: { type: String, default: "", trim: true },
    screenshots: { type: [attachmentSchema], default: [] },
  },
  { _id: false },
);

const repoSchema = new mongoose.Schema(
  {
    repoName: { type: String, default: "", trim: true },
    purpose: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const blockerSchema = new mongoose.Schema(
  {
    date: { type: Date, default: null },
    reason: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const progressSchema = new mongoose.Schema(
  {
    date: { type: Date, default: null },
    progress: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    taskName: { type: String, required: true, trim: true },
    detailedDescriptionVersions: { type: [descriptionVersionSchema], default: [] },
    jiraTicketUrl: { type: String, default: "", trim: true },
    discussions: { type: [discussionSchema], default: [] },
    reposWorkedOn: { type: [repoSchema], default: [] },
    givenDate: { type: Date, default: null },
    startedDate: { type: Date, default: null },
    expectedDeadline: { type: Date, default: null },
    completedOn: { type: Date, default: null },
    prReviewDate: { type: Date, default: null },
    productionDate: { type: Date, default: null },
    numberOfDaysNeeded: { type: Number, default: null },
    numberOfDaysTaken: { type: Number, default: null },
    blockers: { type: [blockerSchema], default: [] },
    dailyProgress: { type: [progressSchema], default: [] },
    appreciatedBy: { type: String, default: "", trim: true },
    appreciationDate: { type: Date, default: null },
    appreciationDescription: { type: String, default: "", trim: true },
    appreciationScreenshots: { type: [attachmentSchema], default: [] },
    additionalNotes: { type: String, default: "", trim: true },
  },
  {
    timestamps: true,
  },
);

export const Task = mongoose.model("Task", taskSchema);
