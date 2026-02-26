





import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

 
export const storeUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();

    if (user !== null) {
       
      return user._id;
    }

     
    return await ctx.db.insert("users", {
      name: identity.name ?? "Anonymous",
      email: identity.email ?? "no-email",
      image: identity.pictureUrl ?? "",
      tokenIdentifier: identity.tokenIdentifier,
      isOnline: true,  
    });
  },
});

 
export const getAllUsers = query({
  handler: async (ctx) => {
    return await ctx.db.query("users").collect();
  },
});