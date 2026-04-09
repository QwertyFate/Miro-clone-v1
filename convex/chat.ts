import { v } from "convex/values";

import { mutation, query } from "./_generated/server";

export const list = query({
  args: { boardId: v.id("boards") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("chatMessages")
      .withIndex("by_board", (q) => q.eq("boardId", args.boardId))
      .order("asc")
      .collect();
  },
});

export const send = mutation({
  args: {
    boardId: v.id("boards"),
    messageId: v.string(),
    senderId: v.string(),
    senderName: v.string(),
    text: v.string(),
    createdAt: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("chatMessages")
      .withIndex("by_message_id", (q) => q.eq("messageId", args.messageId))
      .unique();

    if (existing) return existing;

    return await ctx.db.insert("chatMessages", {
      boardId: args.boardId,
      messageId: args.messageId,
      senderId: args.senderId,
      senderName: args.senderName,
      text: args.text,
      createdAt: args.createdAt,
    });
  },
});

