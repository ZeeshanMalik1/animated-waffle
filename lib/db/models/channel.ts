import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from "mongoose";

const channelSchema = new Schema(
  {
    orgId: { type: Schema.Types.ObjectId, required: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    type: { type: String, enum: ["public", "private"], default: "public" },
    creatorId: { type: Schema.Types.ObjectId, required: true },
    archivedAt: { type: Date, default: null },
  },
  { timestamps: true }
);
channelSchema.index({ orgId: 1, slug: 1 }, { unique: true });

const channelMemberSchema = new Schema(
  {
    orgId: { type: Schema.Types.ObjectId, required: true, index: true },
    channelId: { type: Schema.Types.ObjectId, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
  },
  { timestamps: true }
);
channelMemberSchema.index({ channelId: 1, userId: 1 }, { unique: true });
channelMemberSchema.index({ orgId: 1, userId: 1 });

export type ChannelModel = InferSchemaType<typeof channelSchema> & { _id: Types.ObjectId };
export type ChannelMemberModel = InferSchemaType<typeof channelMemberSchema> & { _id: Types.ObjectId };

export const Channel = model("channel", channelSchema);
export const ChannelMember = model("channel_member", channelMemberSchema);
