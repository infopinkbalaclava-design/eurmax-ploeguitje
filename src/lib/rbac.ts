import { UserDoc } from '../types/firestore';

export const isHeadAdmin = (user?: UserDoc | null) => !!user?.roles?.headAdmin;
export const isTeamAdmin = (user: UserDoc | null | undefined, teamId: string) => {
  if (!user) return false;
  const teamAdminIds = user.roles?.teamAdmins ?? [];
  return isHeadAdmin(user) || teamAdminIds.includes(teamId);
};
export const canManageTeam = isTeamAdmin;
export const canManageUserRoles = (actor?: UserDoc | null) => isHeadAdmin(actor);
export const canCreateShift = (actor: UserDoc | null | undefined, teamId: string) => isTeamAdmin(actor, teamId);
export const canApproveSwap = (actor: UserDoc | null | undefined, teamId: string) => isTeamAdmin(actor, teamId);
export const canPostAnnouncement = (actor: UserDoc | null | undefined, teamId: string) => isTeamAdmin(actor, teamId);
