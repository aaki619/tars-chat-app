import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.string(),
    email: v.string(),
    image: v.string(),
    tokenIdentifier: v.string(),
     
    isOnline: v.optional(v.boolean()), 
  }).index("by_token", ["tokenIdentifier"]),

  presence: defineTable({
    userId: v.id("users"),
    updatedAt: v.number(),
    typingIn: v.optional(v.id("conversations")),
  }).index("by_user", ["userId"]),

  conversations: defineTable({
    name: v.optional(v.string()),  
    isGroup: v.boolean(),
    admin: v.optional(v.id("users")),
    participants: v.array(v.id("users")),
  }).index("by_participants", ["participants"]),

  messages: defineTable({
    body: v.string(),
    format: v.string(),  
    senderId: v.id("users"),
    conversationId: v.id("conversations"),
    seen: v.boolean(),  
    deleted: v.optional(v.boolean()),  
  })
    .index("by_conversation", ["conversationId"])
    .index("by_unread", ["conversationId", "seen", "senderId"]),
});