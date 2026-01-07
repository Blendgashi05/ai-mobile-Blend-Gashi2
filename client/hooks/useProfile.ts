import { useCallback, useEffect, useState } from "react";
import {
  supabase,
  isSupabaseConfigured,
  Profile,
  UpdateProfile,
  uploadProfileImage,
  getProfileImageUrl,
  deleteProfileImage,
} from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!user || !isSupabaseConfigured || !supabase) {
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const { data, error: fetchError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (fetchError) {
        if (fetchError.code === "PGRST116") {
          const newProfile: Profile = {
            id: user.id,
            display_name: null,
            avatar_path: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };

          const { data: insertedData, error: insertError } = await supabase
            .from("profiles")
            .insert({ id: user.id })
            .select()
            .single();

          if (insertError) throw insertError;
          setProfile(insertedData || newProfile);
        } else {
          throw fetchError;
        }
      } else {
        setProfile(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch profile");
    } finally {
      setLoading(false);
    }
  }, [user]);

  const fetchAvatarUrl = useCallback(async () => {
    if (profile?.avatar_path) {
      const url = await getProfileImageUrl(profile.avatar_path);
      setAvatarUrl(url);
    } else {
      setAvatarUrl(null);
    }
  }, [profile?.avatar_path]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    fetchAvatarUrl();
  }, [fetchAvatarUrl]);

  const updateProfile = useCallback(
    async (updates: UpdateProfile) => {
      if (!user || !supabase) throw new Error("Not authenticated");

      const originalProfile = profile;
      setProfile((prev) =>
        prev ? { ...prev, ...updates, updated_at: new Date().toISOString() } : null
      );

      try {
        const { data, error: updateError } = await supabase
          .from("profiles")
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq("id", user.id)
          .select()
          .single();

        if (updateError) throw updateError;
        setProfile(data);
        return data;
      } catch (err) {
        setProfile(originalProfile);
        throw err;
      }
    },
    [user, profile]
  );

  const uploadAvatar = useCallback(
    async (imageUri: string) => {
      if (!user) throw new Error("Not authenticated");

      setUploading(true);
      try {
        const oldAvatarPath = profile?.avatar_path;

        const { path, error: uploadError } = await uploadProfileImage(
          user.id,
          imageUri
        );

        if (uploadError) throw uploadError;

        await updateProfile({ avatar_path: path });

        if (oldAvatarPath && oldAvatarPath !== path) {
          await deleteProfileImage(oldAvatarPath);
        }

        const url = await getProfileImageUrl(path);
        setAvatarUrl(url);

        return { path, url };
      } finally {
        setUploading(false);
      }
    },
    [user, profile?.avatar_path, updateProfile]
  );

  const removeAvatar = useCallback(async () => {
    if (!profile?.avatar_path) return;

    const oldPath = profile.avatar_path;
    setAvatarUrl(null);

    try {
      await updateProfile({ avatar_path: null });
      await deleteProfileImage(oldPath);
    } catch (err) {
      if (oldPath) {
        const url = await getProfileImageUrl(oldPath);
        setAvatarUrl(url);
      }
      throw err;
    }
  }, [profile?.avatar_path, updateProfile]);

  return {
    profile,
    avatarUrl,
    loading,
    uploading,
    error,
    updateProfile,
    uploadAvatar,
    removeAvatar,
    refreshProfile: fetchProfile,
    refreshAvatarUrl: fetchAvatarUrl,
  };
}
