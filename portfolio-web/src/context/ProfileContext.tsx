import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import api from "../services/api";

export interface UserProfile {
  id: number;
  user_id: number;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  bio: string | null;
  country: string | null;
  city: string | null;
  postal_code: string | null;
  avatar: string | null;
  facebook: string | null;
  twitter: string | null;
  linkedin: string | null;
  instagram: string | null;
}

export interface UserData {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
}

export interface ProfileData {
  user: UserData;
  profile: UserProfile | null;
}

interface ProfileContextType {
  data: ProfileData | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  getDisplayName: () => string;
  getInitials: () => string;
}

const ProfileContext = createContext<ProfileContextType | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get("/profile");
      setData(res.data);
    } catch (err) {
      setError("Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const getDisplayName = (): string => {
    if (!data) return "";
    const { profile, user } = data;
    if (profile?.first_name || profile?.last_name) {
      return `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim();
    }
    return user.name;
  };

  const getInitials = (): string => {
    const name = getDisplayName();
    if (!name) return "?";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  };

  return (
    <ProfileContext.Provider value={{ data, loading, error, refetch: fetchProfile, getDisplayName, getInitials }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used within ProfileProvider");
  return ctx;
}