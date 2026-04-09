"use client";

import { SearchInput } from "./search-input";
import { Button } from "@/components/ui/button";
import { useUserProfile } from "@/providers/user-profile-provider";

export const Navbar = () => {
  const { profile, openProfileDialog } = useUserProfile();

  return (
    <div className="flex items-center gap-x-4 p-5">
      <div className="hidden lg:flex lg:flex-1">
        <SearchInput />
      </div>
      <div className="flex-1" />
      <Button variant="outline" onClick={openProfileDialog}>
        {profile?.name || "Set profile"}
      </Button>
    </div>
  );
};
