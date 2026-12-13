import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from "mongoose";

/**
 * An organization (P1-T05). Source of truth for org data (ADR-002/003).
 * Branding is stored here so "Society OS" is a configurable name, not a
 * hardcoded one.
 */
const orgSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: { type: String, default: "" },
    logoUrl: { type: String, default: null },
    branding: {
      accentColor: { type: String, default: "#1f6feb" },
    },
    ownerId: { type: Schema.Types.ObjectId, required: true, index: true },
    settings: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

/** Inferred model type includes _id/createdAt/updatedAt automatically. */
export type OrgModel = InferSchemaType<typeof orgSchema> & {
  _id: Types.ObjectId;
};
export type HydratedOrg = HydratedDocument<OrgModel>;
export type NewOrg = Omit<OrgModel, "_id" | "createdAt" | "updatedAt">;

/** Mongoose model — omit generic to let Mongoose 9 infer the full type. */
export const Org = model("organization", orgSchema);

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

/** Mongoose model — omit generic. */
export const Membership = model("membership", membershipSchema);
