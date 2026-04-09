"use client";

import { toast } from "sonner";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { useUserProfile } from "@/providers/user-profile-provider";

interface NewBoardButtonProps {
  orgId: string;
  disabled?: boolean;
};

export const NewBoardButton = ({
  orgId,
  disabled,
}: NewBoardButtonProps) => {
  const router = useRouter();
  const { profile } = useUserProfile();
  const { mutate, pending } = useApiMutation(api.board.create);

  const onClick = () => {
    if (!profile) return;

    mutate({
      orgId,
      title: "Untitled",
      userId: profile.id,
      userName: profile.name,
    })
      .then((id) => {
        toast.success("Board created");
        router.push(`/board/${id}`);
      })
      .catch(() => toast.error("Failed to create board"));
  }

  return (
    <button
      disabled={pending || disabled}
      onClick={onClick}
      className={cn(
        "col-span-1 aspect-[100/127] bg-purple-600 rounded-lg hover:bg-purple-800 flex flex-col items-center justify-center py-6",
        (pending || disabled) && "opacity-75 hover:bg-purple-600 cursor-not-allowed"
      )}
    >
      <div />
      <Plus className="h-12 w-12 text-white stroke-1" />
      <p className="text-sm text-white font-light">
        New board
      </p>
    </button>
  );
};
