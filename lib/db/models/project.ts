import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from "mongoose";

const projectSchema = new Schema(
  {
    orgId: { type: Schema.Types.ObjectId, required: true, index: true },
    teamId: { type: Schema.Types.ObjectId, default: null, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    ownerId: { type: Schema.Types.ObjectId, required: true, index: true },
    memberIds: [{ type: Schema.Types.ObjectId, ref: "user" }],
    status: {
      type: String,
      enum: ["active", "paused", "done", "archived"],
      default: "active",
      index: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    startDate: { type: Date, default: null },
    dueDate: { type: Date, default: null },
    archivedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

projectSchema.index({ orgId: 1, status: 1 });
projectSchema.index({ orgId: 1, ownerId: 1 });
projectSchema.index({ orgId: 1, slug: 1 }, { unique: true });

export type ProjectModel = InferSchemaType<typeof projectSchema> & {
  _id: Types.ObjectId;
};
export type HydratedProject = HydratedDocument<ProjectModel>;

export const Project = model("project", projectSchema);
