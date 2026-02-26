import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

 
export const getMyConversations = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    const user = await ctx.db.query("users").withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier)).unique();
    if (!user) return [];
    return (await ctx.db.query("conversations").collect()).filter((c) => c.participants.includes(user._id));
  },
});

// Requirement #3: Message Send
export const sendMessage = mutation({
  args: { body: v.string(), conversationId: v.id("conversations"), format: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");
    const user = await ctx.db.query("users").withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier)).unique();
    if (!user) throw new Error("User not found");
    await ctx.db.insert("messages", { body: args.body, format: args.format, senderId: user._id, conversationId: args.conversationId, seen: false });
  },
});

// Requirement #11: Soft Delete Logic 
export const deleteMessage = mutation({
  args: { messageId: v.id("messages") },
  handler: async (ctx, args) => {
    const message = await ctx.db.get(args.messageId);
    if (message) await ctx.db.patch(args.messageId, { deleted: true, body: "This message was deleted" });
  },
});

// Requirement #9: Unread Count
export const getUnreadCount = query({
  args: { conversationId: v.id("conversations"), userId: v.id("users") },
  handler: async (ctx, args) => {
    const unread = await ctx.db.query("messages").withIndex("by_unread", (q) => q.eq("conversationId", args.conversationId).eq("seen", false)).collect();
    return unread.filter(m => m.senderId !== args.userId).length;
  },
});

export const markAsSeen = mutation({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return;
    const user = await ctx.db.query("users").withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier)).unique();
    if (!user) return;
    const unread = await ctx.db.query("messages").withIndex("by_unread", (q) => q.eq("conversationId", args.conversationId).eq("seen", false)).collect();
    for (const m of unread) { if (m.senderId !== user._id) await ctx.db.patch(m._id, { seen: true }); }
  },
});

export const getMessages = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const msgs = await ctx.db.query("messages").withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId)).collect();
    return Promise.all(msgs.map(async (m) => ({ ...m, body: m.format === "image" && !m.deleted ? (await ctx.storage.getUrl(m.body)) ?? m.body : m.body })));
  },
});

export const generateUploadUrl = mutation(async (ctx) => await ctx.storage.generateUploadUrl());

export const getOrCreateConversation = mutation({
  args: { otherUserId: v.id("users") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");
    const user = await ctx.db.query("users").withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier)).unique();
    if (!user) throw new Error("User not found");
    const existing = await ctx.db.query("conversations").filter(q => q.and(q.eq(q.field("isGroup"), false), q.or(q.eq(q.field("participants"), [user._id, args.otherUserId]), q.eq(q.field("participants"), [args.otherUserId, user._id])))).unique();
    return existing ? existing._id : await ctx.db.insert("conversations", { isGroup: false, participants: [user._id, args.otherUserId] });
  },
});

export const createGroup = mutation({
  args: { name: v.string(), participantIds: v.array(v.id("users")) },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");
    const user = await ctx.db.query("users").withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier)).unique();
    if (!user) throw new Error("User not found");
    return await ctx.db.insert("conversations", { name: args.name, isGroup: true, admin: user._id, participants: [...args.participantIds, user._id] });
  },
});