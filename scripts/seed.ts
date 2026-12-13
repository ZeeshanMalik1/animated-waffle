import { connectDB, disconnectDB } from "@/lib/db/connection";
import { Org } from "@/lib/db/models/organization";
import { User } from "@/lib/db/models/user";
import { Membership } from "@/lib/db/models/membership";
import { Channel, ChannelMember } from "@/lib/db/models/channel";
import { Project } from "@/lib/db/models/project";
import { Task } from "@/lib/db/models/task";
import { Folder, Document } from "@/lib/db/models/document";

/**
 * Dev Seed Script (P1-T13).
 * Refuses in production. Idempotent upsert of sample organization, users,
 * channels, projects, tasks, and documents for local development and testing.
 */
async function seed() {
  if (process.env.NODE_ENV === "production") {
    console.error("[seed] Refusing to run seed script in production!");
    process.exit(1);
  }

  console.log("[seed] Connecting to MongoDB...");
  await connectDB();

  console.log("[seed] Seeding users...");
  const seedUsers = [
    { name: "Sara Owner", email: "sara@society.test", bio: "Society President & Owner" },
    { name: "Ahmed Admin", email: "ahmed@society.test", bio: "Tech Lead & Admin" },
    { name: "Fatima Lead", email: "fatima@society.test", bio: "Frontend Mentor" },
    { name: "Daniyal Member", email: "daniyal@society.test", bio: "Junior Member" },
    { name: "Guest Reviewer", email: "guest@society.test", bio: "External Guest" },
  ];

  const userDocs = [];
  for (const u of seedUsers) {
    let doc = await User.findOne({ email: u.email });
    if (!doc) {
      doc = await User.create(u);
    } else {
      doc.name = u.name;
      doc.bio = u.bio;
      await doc.save();
    }
    userDocs.push(doc);
  }
  const [sara, ahmed, fatima, daniyal, guest] = userDocs;

  console.log("[seed] Seeding organization...");
  let org = await Org.findOne({ slug: "sample-society" });
  if (!org) {
    org = await Org.create({
      name: "Sample Society",
      slug: "sample-society",
      description: "Student software engineering society workspace",
      ownerId: sara._id,
      branding: { accentColor: "#1f6feb" },
    });
  }

  console.log("[seed] Seeding memberships...");
  const memberships = [
    { userId: sara._id, role: "owner" },
    { userId: ahmed._id, role: "admin" },
    { userId: fatima._id, role: "member" },
    { userId: daniyal._id, role: "member" },
    { userId: guest._id, role: "guest" },
  ];

  for (const m of memberships) {
    await Membership.findOneAndUpdate(
      { orgId: org._id, userId: m.userId },
      { orgId: org._id, userId: m.userId, role: m.role, status: "active", joinedAt: new Date() },
      { upsert: true, new: true }
    );
  }

  console.log("[seed] Seeding channels...");
  const defaultChannels = [
    { name: "general", description: "General society discussion", type: "public" },
    { name: "announcements", description: "Official society announcements", type: "public" },
    { name: "development", description: "Software development & architecture", type: "public" },
    { name: "frontend", description: "Frontend engineering channel", type: "public" },
    { name: "backend", description: "Backend engineering channel", type: "public" },
    { name: "projects", description: "Active software projects", type: "public" },
    { name: "resources", description: "Learning resources & tutorials", type: "public" },
    { name: "help", description: "Ask for mentoring and help", type: "public" },
  ];

  for (const ch of defaultChannels) {
    let channel = await Channel.findOne({ orgId: org._id, name: ch.name });
    if (!channel) {
      channel = await Channel.create({
        orgId: org._id,
        name: ch.name,
        slug: ch.name,
        description: ch.description,
        type: ch.type,
        creatorId: sara._id,
      });
    }
    // Ensure all active members are in public channels
    for (const u of userDocs) {
      if (u._id.toString() === guest._id.toString() && ch.name !== "general") continue;
      await ChannelMember.findOneAndUpdate(
        { orgId: org._id, channelId: channel._id, userId: u._id },
        { orgId: org._id, channelId: channel._id, userId: u._id },
        { upsert: true }
      );
    }
  }

  console.log("[seed] Seeding projects & tasks...");
  let project = await Project.findOne({ orgId: org._id, slug: "society-os" });
  if (!project) {
    project = await Project.create({
      orgId: org._id,
      name: "Society OS",
      slug: "society-os",
      description: "Building our unified collaboration workspace",
      ownerId: ahmed._id,
      memberIds: [sara._id, ahmed._id, fatima._id, daniyal._id],
      status: "active",
      priority: "high",
    });

    await Task.create([
      {
        orgId: org._id,
        projectId: project._id,
        title: "Setup Next.js App Router and Mongoose connection",
        description: "Initialize project structure and test DB connectivity",
        status: "done",
        priority: "urgent",
        assigneeIds: [ahmed._id],
        creatorId: sara._id,
        labels: ["architecture", "backend"],
      },
      {
        orgId: org._id,
        projectId: project._id,
        title: "Implement authentication with Better Auth",
        description: "Email/password auth, sessions, and protected routes",
        status: "in_progress",
        priority: "high",
        assigneeIds: [ahmed._id, sara._id],
        creatorId: sara._id,
        labels: ["auth", "security"],
      },
      {
        orgId: org._id,
        projectId: project._id,
        title: "Build Kanban board and task management",
        description: "Task CRUD, status columns, drag and drop",
        status: "todo",
        priority: "medium",
        assigneeIds: [fatima._id, daniyal._id],
        creatorId: ahmed._id,
        labels: ["frontend", "tasks"],
      },
    ]);
  }

  console.log("[seed] Seeding documents & folders...");
  let folder = await Folder.findOne({ orgId: org._id, name: "Onboarding" });
  if (!folder) {
    folder = await Folder.create({
      orgId: org._id,
      name: "Onboarding",
      ownerId: sara._id,
      visibility: "org",
    });

    await Document.create({
      orgId: org._id,
      folderId: folder._id,
      title: "Welcome to the Society",
      content: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "Welcome! This is our shared knowledge base. Explore channels, pick up a task from the project board, and join our weekly meetings." }],
          },
        ],
      },
      contentFormat: "tiptap-json",
      ownerId: sara._id,
      lastEditorId: sara._id,
      visibility: "org",
      pinned: true,
    });
  }

  console.log("[seed] Seeding completed successfully!");
  await disconnectDB();
}

seed().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});
