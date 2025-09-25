import React, { useEffect, useState } from 'react';
import { Loader } from '@mantine/core';
import { getAllTeams, createTeam } from '../firebase/firebaseService';

const TeamPage = ({ user, onBack }) => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const teamData = await getAllTeams();
      setTeams(teamData || []);
    } catch (error) {
      console.error('Error fetching teams:', error);
      setTeams([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleCreateTeam = async (preset) => {
    try {
      const newTeam = {
        name: preset?.name || 'Nieuw team',
        description: preset?.description || 'Team aangemaakt via Team Page',
        members: Array.isArray(preset?.members) ? preset.members : [],
        createdAt: new Date().toISOString(),
        createdBy: user ? user.uid || user.id : 'anonymous'
      };
      const id = await createTeam(newTeam);
      console.log('Created team with ID:', id);
      await fetchTeams();
    } catch (error) {
      console.error('Error creating team:', error);
    }
  };

  const handleCreateFromPrompt = () => {
    const teamName = prompt('Enter team name:');
    if (!teamName) return;
    void handleCreateTeam({
      name: teamName,
      description: 'Klik om teamdetails later uit te breiden'
    });
  };

  return (
    <main className="layout-max layout-stack" style={{ paddingTop: 'clamp(2rem, 5vw, 3rem)', paddingBottom: 'clamp(2rem, 5vw, 3rem)' }}>
      <header className="layout-stack layout-stack--tight" style={{ gap: '0.75rem' }}>
        <button type="button" className="back-button" onClick={onBack}>
          Terug
        </button>
        <div className="layout-stack layout-stack--tight">
          <h1 className="section-title" style={{ margin: 0 }}>Teams</h1>
          <p className="section-subtitle" style={{ maxWidth: '48ch' }}>
            Beheer je teams, leden en beschrijvingen. Deze pagina schaalt soepel mee van mobiel tot desktop.
          </p>
        </div>
        <div className="wrap-group" style={{ justifyContent: 'flex-start' }}>
          <button type="button" className="btn btn-primary" onClick={() => handleCreateTeam()}>
            Snel nieuw team
          </button>
          <button type="button" className="btn" onClick={handleCreateFromPrompt}>
            Teamnaam invoeren
          </button>
        </div>
      </header>

      <section className="surface" aria-live="polite">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '2.5rem' }}>
            <Loader color="teal" size="lg" />
          </div>
        ) : teams.length === 0 ? (
          <div className="layout-stack layout-stack--tight" style={{ textAlign: 'center' }}>
            <h2 className="section-subtitle" style={{ marginBottom: 0 }}>Nog geen teams</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Maak het eerste team aan om leden toe te voegen en activiteiten te plannen.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => handleCreateTeam({ name: 'Voorbeeldteam', description: 'Dit is een voorbeeldteam (pas later aan).' })}>
              Maak voorbeeldteam
            </button>
          </div>
        ) : (
          <div className="card-grid">
            {teams.map((team) => (
              <article key={team.id} className="surface surface--muted" style={{ padding: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <header>
                  <h2 style={{ margin: 0, fontSize: 'clamp(1.15rem, 0.4vw + 1.05rem, 1.4rem)', color: 'var(--brand-700)' }}>{team.name}</h2>
                  <p style={{ margin: '0.35rem 0 0', color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
                    {team.description || 'Nog geen beschrijving toegevoegd.'}
                  </p>
                </header>
                {Array.isArray(team.members) && team.members.length > 0 && (
                  <div className="wrap-group" style={{ marginTop: '0.5rem' }}>
                    {team.members.map((member) => (
                      <span key={member.id || member.name} className="chip">
                        {member.name || 'Onbekend'}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default TeamPage;
