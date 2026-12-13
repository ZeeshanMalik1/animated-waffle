import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from "mongoose";

const documentSchema = new Schema(
  {
    orgId: { type: Schema.Types.ObjectId, required: true, index: true },
    folderId: { type: Schema.Types.ObjectId, default: null, index: true },
    title: { type: String, required: true, trim: true },
    content: { type: Schema.Types.Mixed, default: {} },
    contentFormat: { type: String, default: "tiptap-json" },
    ownerId: { type: Schema.Types.ObjectId, required: true },
    visibility: { type: String, enum: ["org", "team", "project", "private"], default: "org" },
    pinned: { type: Boolean, default: false },
    version: { type: Number, default: 1 },
    archivedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

documentSchema.index({ orgId: 1, folderId: 1 });
documentSchema.index({ orgId: 1, visibility: 1 });
documentSchema.index({ orgId: 1, pinned: 1 });

export type DocumentModel = InferSchemaType<typeof documentSchema> & { _id: Types.ObjectId };
export type HydratedDocument = HydratedDocument<DocumentModel>;

export const Document = model("document", documentSchema);
