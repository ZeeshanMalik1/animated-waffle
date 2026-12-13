import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from "mongoose";

const taskSchema = new Schema(
  {
    orgId: { type: Schema.Types.ObjectId, required: true, index: true },
    projectId: { type: Schema.Types.ObjectId, default: null, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["backlog", "todo", "in_progress", "in_review", "done"],
      default: "todo",
    },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    assigneeIds: [{ type: Schema.Types.ObjectId, ref: "user" }],
    creatorId: { type: Schema.Types.ObjectId, required: true },
    labels: [{ type: String }],
    dueDate: { type: Date, default: null },
    parentTaskId: { type: Schema.Types.ObjectId, default: null },
    position: { type: Number, default: 0 },
  },
  { timestamps: true }
);
taskSchema.index({ orgId: 1, projectId: 1, status: 1 });
taskSchema.index({ orgId: 1, assigneeIds: 1 });

export type TaskModel = InferSchemaType<typeof taskSchema> & { _id: Types.ObjectId };
export type HydratedTask = HydratedDocument<TaskModel>;

export const Task = model("task", taskSchema);
