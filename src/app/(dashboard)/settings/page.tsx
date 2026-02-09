"use client";

import { useState, useEffect } from "react";
import { useUser } from "@/hooks/use-user";
import { createClient } from "@/lib/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ProfileCard,
  PreferencesCard,
  TeamManagement,
  ActivityLogSection,
} from "@/components/settings";
import type { Profile, UserRole } from "@/types/database";

export default function SettingsPage() {
  const { profile, loading, isOwner, isAdmin, isStaff, refetch } = useUser();
  const supabase = createClient();

  const [teamMembers, setTeamMembers] = useState<Profile[]>([]);
  const [loadingTeam, setLoadingTeam] = useState(false);

  useEffect(() => {
    if (isOwner) {
      fetchTeamMembers();
    }
  }, [isOwner]);

  const fetchTeamMembers = async () => {
    setLoadingTeam(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) throw error;
      setTeamMembers(data || []);
    } catch (err) {
      console.error("Error fetching team members:", err);
    } finally {
      setLoadingTeam(false);
    }
  };

  const handleSaveProfile = async (name: string) => {
    if (!profile) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from("profiles") as any)
      .update({ name, updated_at: new Date().toISOString() })
      .eq("id", profile.id);

    if (error) throw error;
    await refetch();
  };

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase.from("profiles") as any)
        .update({ role: newRole, updated_at: new Date().toISOString() })
        .eq("id", userId);

      if (error) throw error;

      await fetchTeamMembers();
      if (userId === profile?.id) {
        await refetch();
      }
    } catch (err) {
      console.error("Error updating role:", err);
    }
  };

  const handleToggleActive = async (userId: string, currentStatus: boolean) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase.from("profiles") as any)
        .update({ is_active: !currentStatus, updated_at: new Date().toISOString() })
        .eq("id", userId);

      if (error) throw error;
      await fetchTeamMembers();
    } catch (err) {
      console.error("Error toggling user status:", err);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-75" />
          <Skeleton className="h-75" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account and preferences.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileCard profile={profile} onSave={handleSaveProfile} />
        <PreferencesCard profile={profile} />
      </div>

      {isOwner && (
        <TeamManagement
          teamMembers={teamMembers}
          currentUserId={profile?.id}
          loading={loadingTeam}
          onRoleChange={handleRoleChange}
          onToggleActive={handleToggleActive}
        />
      )}

      {(isOwner || isAdmin || isStaff) && (
        <ActivityLogSection
          userRole={isOwner ? "owner" : isAdmin ? "admin" : "staff"}
        />
      )}
    </div>
  );
}
