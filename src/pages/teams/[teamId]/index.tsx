import { useRouter } from 'next/router';
import { useAuth } from '@/firebase/useAuth';
import { useFirestoreCollection } from '@/firebase/useFirestoreCollection';
import { collection, query, where } from 'firebase/firestore';
import { db } from '@/firebase/init';
import { Shift, Announcement, UserDoc } from '@/types/firestore';
import { canManageTeam } from '@/lib/rbac';

const TeamDashboardPage = () => {
  const router = useRouter();
  const { teamId } = router.query;
  const { user, userDoc, loading: authLoading } = useAuth();

  const shiftsQuery = teamId ? query(collection(db, `teams/${teamId}/shifts`)) : null;
  const announcementsQuery = teamId ? query(collection(db, `teams/${teamId}/announcements`)) : null;
  const membersQuery = teamId
    ? query(collection(db, 'users'), where('roles.teamAdmins', 'array-contains', teamId))
    : null;

  const { data: shifts, loading: shiftsLoading } = useFirestoreCollection<Shift>(shiftsQuery);
  const { data: announcements, loading: announcementsLoading } = useFirestoreCollection<Announcement>(announcementsQuery);
  const { data: members, loading: membersLoading } = useFirestoreCollection<UserDoc>(membersQuery);

  if (authLoading || shiftsLoading || announcementsLoading || membersLoading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    router.push('/login');
    return null;
  }

  const canManage = canManageTeam(userDoc, teamId as string);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Team Dashboard {canManage && '(Admin)'}</h1>
      
      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-2">Announcements</h2>
        {announcements?.map(a => <div key={a.id} className="p-2 border-b">{a.text}</div>)}
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-2">Upcoming Shifts</h2>
        {shifts?.map(s => <div key={s.id} className="p-2 border-b">{new Date(s.startAt).toLocaleString()}</div>)}
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-2">Team Members</h2>
        {members?.map(m => <div key={m.uid} className="p-2 border-b">{m.displayName}</div>)}
      </section>
    </div>
  );
};

export default TeamDashboardPage;
