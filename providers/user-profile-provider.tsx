"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  UserProfile,
  PROFILE_STORAGE_KEY,
  buildProfileId,
  normalizeEmail,
} from "@/lib/user-profile";

type UserProfileContextValue = {
  profile: UserProfile | null;
  openProfileDialog: () => void;
};

const UserProfileContext = createContext<UserProfileContextValue>({
  profile: null,
  openProfileDialog: () => undefined,
});

const loadStoredProfiles = (): UserProfile[] => {
  const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as UserProfile[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const UserProfileProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [mounted, setMounted] = useState(false);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [open, setOpen] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const existing = loadStoredProfiles();
    setProfiles(existing);
  }, []);

  const persist = async (nextProfile: UserProfile, nextProfiles: UserProfile[]) => {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(nextProfiles));
    setProfiles(nextProfiles);
    setProfile(nextProfile);
    setName(nextProfile.name);
    setEmail(nextProfile.email);

    const response = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nextProfile),
    });

    if (!response.ok) {
      throw new Error("Failed to persist profile session");
    }

    setOpen(false);
  };

  const onSave = async () => {
    const trimmedName = name.trim();
    const normalizedEmail = normalizeEmail(email);

    if (!trimmedName || !normalizedEmail) {
      toast.error("Name and email are required");
      return;
    }

    setSaving(true);
    try {
      const nextProfile: UserProfile = {
        id: buildProfileId(normalizedEmail),
        name: trimmedName,
        email: normalizedEmail,
      };

      const withoutDuplicate = profiles.filter((p) => p.id !== nextProfile.id);
      const nextProfiles = [nextProfile, ...withoutDuplicate].slice(0, 10);

      await persist(nextProfile, nextProfiles);
      toast.success("Profile saved");
    } catch {
      toast.error("Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const onSelect = async (selected: UserProfile) => {
    setSaving(true);
    try {
      const withoutDuplicate = profiles.filter((p) => p.id !== selected.id);
      const nextProfiles = [selected, ...withoutDuplicate].slice(0, 10);
      await persist(selected, nextProfiles);
    } catch {
      toast.error("Failed to load profile");
    } finally {
      setSaving(false);
    }
  };

  const value = useMemo(
    () => ({
      profile,
      openProfileDialog: () => setOpen(true),
    }),
    [profile]
  );

  return (
    <UserProfileContext.Provider value={value}>
      {mounted && (
        <Dialog open={open} onOpenChange={(next) => setOpen(next || !profile)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Enter your profile</DialogTitle>
              <DialogDescription>
                Choose an existing profile or enter your name and email.
              </DialogDescription>
            </DialogHeader>

            {profiles.length > 0 && (
              <div className="space-y-2">
                {profiles.map((saved) => (
                  <button
                    key={saved.id}
                    disabled={saving}
                    onClick={() => onSelect(saved)}
                    className="w-full border rounded-md p-2 text-left hover:bg-slate-50 disabled:opacity-50"
                  >
                    <p className="text-sm font-medium">{saved.name}</p>
                    <p className="text-xs text-muted-foreground">{saved.email}</p>
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Display name"
              />
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
              />
            </div>

            <DialogFooter>
              <Button disabled={saving} onClick={onSave}>
                Continue
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      {children}
    </UserProfileContext.Provider>
  );
};

export const useUserProfile = () => useContext(UserProfileContext);

