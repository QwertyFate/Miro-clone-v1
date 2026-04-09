"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { nanoid } from "nanoid";
import { ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "convex/react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useBroadcastEvent, useEventListener, useSelf } from "@/liveblocks.config";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useApiMutation } from "@/hooks/use-api-mutation";

type ChatMessage = {
  type: "CHAT_MESSAGE";
  messageId: string;
  senderName: string;
  senderId: string;
  text: string;
  createdAt: number;
};

const MAX_MESSAGES = 80;

export const ChatPanel = ({ boardId }: { boardId: string }) => {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [minimized, setMinimized] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const broadcast = useBroadcastEvent();
  const { mutate: persistMessage } = useApiMutation((api as any).chat.send);
  const me = useSelf();
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);
  const persistedMessages = useQuery((api as any).chat.list, {
    boardId: boardId as Id<"boards">,
  });

  useEffect(() => {
    if (!persistedMessages) return;

    setMessages((prev) => {
      const merged = [...prev, ...persistedMessages]
        .map((msg) => ({
          type: "CHAT_MESSAGE" as const,
          messageId: msg.messageId,
          senderId: msg.senderId,
          senderName: msg.senderName,
          text: msg.text,
          createdAt: msg.createdAt,
        }))
        .sort((a, b) => a.createdAt - b.createdAt);

      const deduped = merged.filter(
        (msg, index, arr) =>
          arr.findIndex((candidate) => candidate.messageId === msg.messageId) === index
      );

      return deduped.slice(-MAX_MESSAGES);
    });
  }, [persistedMessages]);

  useEventListener(({ event }) => {
    if (event.type !== "CHAT_MESSAGE") return;

    setMessages((prev) => {
      if (prev.some((msg) => msg.messageId === event.messageId)) return prev;
      return [...prev, event].slice(-MAX_MESSAGES);
    });

    if (event.senderId !== (me.id || "unknown-user")) {
      toast(`${event.senderName} sent a new message`, {
        duration: 1000,
        closeButton: true,
      });
      if (minimized) {
        setUnreadCount((prev) => prev + 1);
      }
    }
  });

  const senderName = useMemo(
    () => me.info?.name?.trim() || "Teammate",
    [me.info?.name]
  );
  const senderId = useMemo(() => me.id || "unknown-user", [me.id]);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    const nextMessage: ChatMessage = {
      type: "CHAT_MESSAGE",
      messageId: nanoid(),
      senderName,
      senderId,
      text: trimmed,
      createdAt: Date.now(),
    };

    setMessages((prev) => [...prev, nextMessage].slice(-MAX_MESSAGES));
    broadcast(nextMessage);
    persistMessage({
      boardId: boardId as Id<"boards">,
      messageId: nextMessage.messageId,
      senderId: nextMessage.senderId,
      senderName: nextMessage.senderName,
      text: nextMessage.text,
      createdAt: nextMessage.createdAt,
    }).catch(() => toast.error("Failed to save message"));
    setText("");
  };

  const onToggleMinimize = () => {
    setMinimized((prev) => {
      const next = !prev;
      if (!next) {
        setUnreadCount(0);
      }
      return next;
    });
  };

  return (
    <div className="absolute bottom-3 right-3 w-80 bg-white shadow-md rounded-lg border z-20">
      <div className="px-3 py-2 border-b flex items-center justify-between">
        <p className="text-sm font-semibold text-purple-700">Team Chat</p>
        <button
          type="button"
          onClick={onToggleMinimize}
          className="text-muted-foreground hover:text-purple-700 transition"
          aria-label={minimized ? "Expand chat" : "Minimize chat"}
        >
          <span className="inline-flex items-center gap-2">
            {minimized && unreadCount > 0 && (
              <span className="inline-flex min-w-5 h-5 px-1.5 items-center justify-center rounded-full bg-purple-600 text-white text-[10px] font-semibold animate-pulse">
                {unreadCount}
              </span>
            )}
            {minimized ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </button>
      </div>
      {!minimized && (
        <>
      <div className="h-52 overflow-y-auto px-3 py-2 space-y-2">
        {messages.length === 0 && (
          <p className="text-xs text-muted-foreground">
            Start the conversation with your team.
          </p>
        )}
        {messages.map((message) => (
          <div key={message.messageId} className="text-sm">
            <span className="font-semibold text-purple-700">
              {message.senderName}
            </span>
            <span className="text-muted-foreground text-xs ml-2">
              {new Date(message.createdAt).toLocaleTimeString()}
            </span>
            <p className="leading-5 break-words">{message.text}</p>
          </div>
        ))}
        <div ref={endOfMessagesRef} />
      </div>
      <form onSubmit={onSubmit} className="p-2 border-t flex gap-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          maxLength={240}
        />
        <Button type="submit" size="sm">
          Send
        </Button>
      </form>
        </>
      )}
    </div>
  );
};

