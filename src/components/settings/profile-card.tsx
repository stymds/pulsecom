"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Pencil, Check, X } from "lucide-react";
import type { Profile, UserRole } from "@/types/database";

interface ProfileCardProps {
  profile: Profile | null;
  onSave: (name: string) => Promise<void>;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getRoleBadgeVariant(role: UserRole) {
  switch (role) {
    case "owner":
      return "default";
    case "admin":
      return "secondary";
    case "staff":
      return "outline";
    case "viewer":
      return "outline";
  }
}

export function ProfileCard({ profile, onSave }: ProfileCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.name) {
      setEditName(profile.name);
    }
  }, [profile?.name]);

  const handleSaveProfile = async () => {
    if (!profile || !editName.trim()) return;

    setSaving(true);
    setSaveError(null);

    try {
      await onSave(editName.trim());
      setIsEditing(false);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditName(profile?.name || "");
    setIsEditing(false);
    setSaveError(null);
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Profile
          </CardTitle>
          <CardDescription>
            Your personal account information
          </CardDescription>
        </div>
        {!isEditing && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(true)}
            className="gap-2"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-primary/20">
            <AvatarImage src={profile?.avatar_url || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-lg font-medium">
              {profile?.name ? getInitials(profile.name) : "??"}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-lg font-medium">{profile?.name}</h3>
            <p className="text-sm text-muted-foreground">{profile?.email}</p>
            <Badge variant={getRoleBadgeVariant(profile?.role || "viewer")} className="mt-1 capitalize">
              {profile?.role}
            </Badge>
          </div>
        </div>

        <div className="space-y-4">
          {isEditing ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter your name"
                />
              </div>
              {saveError && (
                <p className="text-sm text-destructive">{saveError}</p>
              )}
              <div className="flex gap-2">
                <Button
                  onClick={handleSaveProfile}
                  disabled={saving || !editName.trim()}
                  className="gap-2"
                >
                  <Check className="h-4 w-4" />
                  {saving ? "Saving..." : "Save"}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="gap-2"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <Label className="text-muted-foreground">Name</Label>
                <p className="text-sm mt-1">{profile?.name}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Email</Label>
                <p className="text-sm mt-1">{profile?.email}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Role</Label>
                <p className="text-sm mt-1 capitalize">{profile?.role}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Account Status</Label>
                <div className="mt-1">
                  {profile?.is_active ? (
                    <Badge variant="default" className="bg-green-500/10 text-green-500 hover:bg-green-500/20">
                      Active
                    </Badge>
                  ) : (
                    <Badge variant="destructive">Inactive</Badge>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
