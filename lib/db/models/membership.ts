import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from "mongoose";

/** Membership (P1-T05). One row per (org, user). */
export const ORG_ROLES = ["owner", "admin", "member", "guest"] as const;
export type OrgRole = (typeof ORG_ROLES)[number];

const membershipSchema = new Schema(
  {
    orgId: { type: Schema.Types.ObjectId, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    role: { type: String, enum: ORG_ROLES, required: true, default: "member" },
    status: { type: String, enum: ["active", "invited", "left"], required: true, default: "active" },
    invitedBy: { type: Schema.Types.ObjectId, default: null },
    joinedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

/** Inferred model type includes _id/createdAt/updatedAt automatically. */
export type MembershipModel = InferSchemaType<typeof membershipSchema> & {
  _id: Types.ObjectId;
};
export type HydratedMembership = HydratedDocument<MembershipModel>;
export type NewMembership = Omit<MembershipModel, "_id" | "createdAt" | "updatedAt">;

/** Mongoose model — omit generic to let Mongoose 9 infer the full type. */
export const Membership = model("membership", membershipSchema);
