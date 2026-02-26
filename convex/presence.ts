

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const updatePresence = mutation({
  args: { typingIn: v.optional(v.id("conversations")) },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return;
    const user = await ctx.db.query("users").withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier)).unique();
    if (!user) return;
    
    const existing = await ctx.db.query("presence").withIndex("by_user", (q) => q.eq("userId", user._id)).unique();
    
    if (existing) {
      await ctx.db.patch(existing._id, { updatedAt: Date.now(), typingIn: args.typingIn });
    } else {
      await ctx.db.insert("presence", { userId: user._id, updatedAt: Date.now(), typingIn: args.typingIn });
    }
  },
});

export const getUserPresence = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const p = await ctx.db.query("presence").withIndex("by_user", (q) => q.eq("userId", args.userId)).unique();
    if (!p) return { status: "offline", lastSeen: null };
    
    // FIX: Offline status check  
    const isOnline = Date.now() - p.updatedAt < 12000;
    return { status: isOnline ? "online" : "offline", lastSeen: p.updatedAt };
  },
});

export const getTypingIndicator = query({
  args: { conversationId: v.id("conversations"), otherUserId: v.id("users") },
  handler: async (ctx, args) => {
    const p = await ctx.db.query("presence").withIndex("by_user", (q) => q.eq("userId", args.otherUserId)).unique();
    // TypingIndicator check (Strict 2.5 seconds)
  
    return p?.typingIn === args.conversationId && (Date.now() - p.updatedAt < 2500);
  },
});