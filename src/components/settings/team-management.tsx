"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Users,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Eye,
} from "lucide-react";
import type { Profile, UserRole } from "@/types/database";

interface TeamManagementProps {
  teamMembers: Profile[];
  currentUserId: string | undefined;
  loading: boolean;
  onRoleChange: (userId: string, newRole: UserRole) => void;
  onToggleActive: (userId: string, currentStatus: boolean) => void;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getRoleIcon(role: UserRole) {
  switch (role) {
    case "owner":
      return <ShieldAlert className="h-4 w-4 text-primary" />;
    case "admin":
      return <ShieldCheck className="h-4 w-4 text-blue-500" />;
    case "staff":
      return <Shield className="h-4 w-4 text-green-500" />;
    case "viewer":
      return <Eye className="h-4 w-4 text-muted-foreground" />;
  }
}

export function TeamManagement({
  teamMembers,
  currentUserId,
  loading,
  onRoleChange,
  onToggleActive,
}: TeamManagementProps) {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Team Management
        </CardTitle>
        <CardDescription>
          Manage team members and their roles
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-md border border-border/50">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teamMembers.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={member.avatar_url || undefined} />
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {getInitials(member.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{member.name}</span>
                          {member.id === currentUserId && (
                            <Badge variant="outline" className="text-xs">
                              You
                            </Badge>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {member.email}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getRoleIcon(member.role)}
                        <Select
                          value={member.role}
                          onValueChange={(value) =>
                            onRoleChange(member.id, value as UserRole)
                          }
                          disabled={member.id === currentUserId}
                        >
                          <SelectTrigger className="w-28 h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="owner">Owner</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="staff">Staff</SelectItem>
                            <SelectItem value="viewer">Viewer</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </TableCell>
                    <TableCell>
                      {member.is_active ? (
                        <Badge
                          variant="outline"
                          className="bg-green-500/10 text-green-500 border-green-500/20"
                        >
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="destructive">Inactive</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          onToggleActive(member.id, member.is_active)
                        }
                        disabled={member.id === currentUserId}
                      >
                        {member.is_active ? "Deactivate" : "Activate"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <div className="mt-4 p-4 rounded-lg bg-muted/30 border border-border/30">
          <h4 className="font-medium mb-2">Role Permissions</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-medium">
                <ShieldAlert className="h-4 w-4 text-primary" />
                Owner
              </div>
              <p className="text-muted-foreground text-xs">
                Full access, manage team
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-medium">
                <ShieldCheck className="h-4 w-4 text-blue-500" />
                Admin
              </div>
              <p className="text-muted-foreground text-xs">
                Manage orders, products
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-medium">
                <Shield className="h-4 w-4 text-green-500" />
                Staff
              </div>
              <p className="text-muted-foreground text-xs">
                Process orders, view data
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-medium">
                <Eye className="h-4 w-4 text-muted-foreground" />
                Viewer
              </div>
              <p className="text-muted-foreground text-xs">
                Read-only, see finances
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
