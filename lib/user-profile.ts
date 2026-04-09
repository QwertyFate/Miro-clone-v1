export const INTERNAL_ORG_ID = "internal";
export const PROFILE_COOKIE_NAME = "mira_profile";
export const PROFILE_STORAGE_KEY = "mira_profiles";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
};

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const buildProfileId = (email: string) => normalizeEmail(email);

