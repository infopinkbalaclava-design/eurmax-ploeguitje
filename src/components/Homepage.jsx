import React, { useState, useEffect } from 'react';
import { Button, Group, Text, Modal, TextInput } from '@mantine/core';
import PloeguitjeForm from './PloeguitjeForm';
import { auth } from '../firebase';
// Dashboards are routed in App
import { getUsersByNormalizedTeam } from '../users';
import { useToast } from './ToastContext';
import LoadingSpinner from './LoadingSpinner';
import { createTeam } from '../firebase/firebaseService';

// Dummy LinkedIn posts fetcher (replace with real API if available)
const fetchLinkedInPosts = async () => {
  // Simulate fetching posts
  return [
    {
      id: 1,
      title: 'Euramax wint innovatieprijs!',
      url: 'https://www.linkedin.com/company/euramax/posts/1',
      date: '2025-08-20',
      summary: 'Euramax is erkend voor zijn innovatieve oplossingen in de metaalindustrie.'
    },
    {
      id: 2,
      title: 'Nieuwe productlancering: ColorMax Pro',
      url: 'https://www.linkedin.com/company/euramax/posts/2',
      date: '2025-08-15',
      summary: 'Introductie van ColorMax Pro, de volgende generatie coil coating technologie.'
    }
  ];
};

export default function Homepage({ onEmailLogin, onPloeguitje, onTeamPage, onLoginClick }) {
  const toast = useToast();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreatingTeam, setIsCreatingTeam] = useState(false);
  // Email/password login button & modal removed from homepage menu
  const [modalOpened, setModalOpened] = useState(false);
  const [showPloeguitjeForm, setShowPloeguitjeForm] = useState(false);
  const [showPloeguitjePicker, setShowPloeguitjePicker] = useState(false);
  const [pickerTeamName, setPickerTeamName] = useState('');
  // Removed local email/password state for homepage modal
  const [invitationCode, setInvitationCode] = useState('');
  const [isAdminUser, setIsAdminUser] = useState(false);
  // App handles logged-in routing
  const [teamView, setTeamView] = useState(null);

  useEffect(() => {
    fetchLinkedInPosts().then(data => {
      setPosts(data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (currentUser && currentUser.email === 'olaf@euramax.eu') {
      setIsAdminUser(true);
    }
  }, []);

  // Removed handleLogin logic for homepage modal

  const handleInvitationSubmit = () => {
    if (!invitationCode) {
      toast.showError('Voer een uitnodigingscode in.');
      return;
    }

    getUsersByNormalizedTeam(invitationCode).then((teamUsers) => {
      if (teamUsers.length > 0) {
        // Use the canonical team name from the first user match
        const canonicalTeam = teamUsers[0]?.team || invitationCode;
        setPickerTeamName(canonicalTeam);
        setShowPloeguitjePicker(true);
      } else {
        toast.showError('Geen team gevonden met deze uitnodigingscode.');
      }
    }).catch(() => {
      toast.showError('Er is een fout opgetreden bij het laden van het team.');
    });
  };

  const fullMessage = `Beste allemaal,\n\nHierbij ontvangen jullie de laatste mogelijkheid tot opgave voor het Euramax Tuinfeest op Zaterdag 30 Augustus 2025.\n\nDus mocht je je nog niet hebben aangemeld:\n\nMeld je aan voor het eind van deze week (15-8) via personeelsvereniging@euramax.eu.\n\nGraag daarbij vermelden met hoeveel personen jullie komen.\n\nSamen zorgen we ervoor dat het een geweldige zomerse dag gaat worden!\n\nGroetjes PV-De Lakspatten 2.0`;

  // Let App control routing after auth; do not short-circuit here.

  if (showPloeguitjePicker) {
    return (
      <PloeguitjeForm
        isAdmin={isAdminUser}
        teamShift={null}
        setTeamShift={() => {}}
        onSubmit={() => alert('Ploeguitje ingediend!')}
        team={pickerTeamName}
      />
    );
  }

  return (
    <main className="layout-max layout-stack" style={{ paddingBottom: 'clamp(3rem, 6vw, 4rem)', paddingTop: 'clamp(2.5rem, 6vw, 4rem)' }}>
      <section className="surface surface--muted layout-stack layout-stack--tight" aria-labelledby="homepage-hero">
        <header className="wrap-group" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div className="layout-stack layout-stack--tight" style={{ maxWidth: 'min(420px, 90vw)' }}>
            <span className="section-subtitle" style={{ textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--brand-600)' }}>Personeelsvereniging Euramax</span>
            <h1 id="homepage-hero" className="section-title" style={{ fontSize: 'clamp(1.8rem, 1vw + 2.2rem, 3rem)', color: '#0d3a32' }}>
              Samen plannen, vieren en verbinden
            </h1>
            <p className="section-subtitle" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Alle ploeguitjes, teams en community-updates in één moderne werkplek. Gemaakt voor mobiles, tablets en desktops.
            </p>
            <div className="wrap-group" style={{ marginTop: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (onPloeguitje) onPloeguitje(); else setShowPloeguitjeForm(true);
                }}
              >
                Ploeguitje Kiezer
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => (onTeamPage ? onTeamPage() : onEmailLogin?.())}
              >
                Team pagina
              </button>
              <button
                type="button"
                className="btn"
                onClick={async () => {
                  try {
                    const teamName = prompt('Enter a name for the test team:');
                    if (!teamName) return;

                    setIsCreatingTeam(true);
                    const teamData = {
                      name: teamName,
                      description: 'Test team created from homepage',
                      members: [],
                      createdAt: new Date().toISOString()
                    };

                    const teamId = await createTeam(teamData);
                    toast.addToast({
                      title: 'Success',
                      message: 'Team created successfully with ID: ' + teamId,
                      type: 'success'
                    });
                    if (onTeamPage) onTeamPage();
                  } catch (error) {
                    console.error('Error creating team:', error);
                    toast.addToast({
                      title: 'Error',
                      message: 'Failed to create team: ' + (error.message || 'Unknown error'),
                      type: 'error'
                    });
                  } finally {
                    setIsCreatingTeam(false);
                  }
                }}
                disabled={isCreatingTeam}
              >
                Maak testteam
              </button>
              <a className="btn btn-ghost" href="/casino">Casino</a>
              <button
                type="button"
                className="btn btn-primary"
                style={{ background: 'linear-gradient(135deg, #ffd7ae, #ffb970)', color: '#7a3f00', borderColor: '#ffb970' }}
                onClick={() => (onLoginClick ? onLoginClick() : onEmailLogin?.())}
              >
                Login
              </button>
            </div>
          </div>
          <div className="surface surface--flat" style={{ minWidth: 'min(320px, 80vw)', flex: '1 1 320px' }}>
            <div className="layout-stack layout-stack--tight">
              <Text size="sm" style={{ fontWeight: 700, color: 'var(--brand-600)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Live team stats
              </Text>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.75rem' }}>
                <li className="surface surface--muted" style={{ padding: '0.75rem 1rem' }}>
                  <strong style={{ display: 'block', color: '#0d3a32' }}>Realtime ploeguitjes</strong>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Bekijk inzendingen en winnaars met live ranking.</span>
                </li>
                <li className="surface surface--muted" style={{ padding: '0.75rem 1rem' }}>
                  <strong style={{ display: 'block', color: '#0d3a32' }}>Team aanwezigheid</strong>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Zie wie online is, plan shifts en beheer leden.</span>
                </li>
                <li className="surface surface--muted" style={{ padding: '0.75rem 1rem' }}>
                  <strong style={{ display: 'block', color: '#0d3a32' }}>Communicatie & updates</strong>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Deel aankondigingen en bedrijfsnieuws centraal.</span>
                </li>
              </ul>
            </div>
          </div>
        </header>
      </section>

      {teamView ? (
        <section className="surface layout-stack" aria-labelledby="team-preview-title">
          <h2 id="team-preview-title" className="section-title">Teamleden</h2>
          <ul className="layout-stack" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            {teamView.map((member) => (
              <li key={member.name} className="surface surface--muted" style={{ padding: '0.75rem 1rem' }}>
                <strong style={{ display: 'block', color: '#0d3a32' }}>{member.name}</strong>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{member.isAdmin ? 'Admin' : 'Lid'}</span>
              </li>
            ))}
          </ul>
          <Button variant="outline" onClick={() => setTeamView(null)} style={{ alignSelf: 'flex-start' }}>Terug</Button>
        </section>
      ) : showPloeguitjeForm && (
        <Modal opened={showPloeguitjeForm} onClose={() => setShowPloeguitjeForm(false)} title="Voer uitnodigingscode in" centered styles={{ modal: { width: '92vw', maxWidth: 420 } }}>
          <TextInput
            label="Uitnodigingscode"
            placeholder="Voer de code in"
            value={invitationCode}
            onChange={(event) => setInvitationCode(event.currentTarget.value)}
            style={{ marginBottom: 16 }}
            aria-describedby="invitation-help"
          />
          <div id="invitation-help" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 16 }}>Vraag je teamleider om de code.</div>
          <Button fullWidth style={{ background: 'var(--brand)', color: '#fff', fontWeight: 600, borderRadius: 'var(--radius)' }} onClick={handleInvitationSubmit}>Verzenden</Button>
        </Modal>
      )}

      <section className="surface" aria-labelledby="business-update-heading">
        <div className="layout-stack layout-stack--tight">
          <div className="chip" style={{ background: 'rgba(217,119,6,0.12)', color: '#d97706' }}>Nieuw</div>
          <h2 id="business-update-heading" className="section-title" style={{ textAlign: 'center', color: '#b45309' }}>
            Belangrijke bedrijfsupdate
          </h2>
          <p style={{ color: '#433519', textAlign: 'center', fontWeight: 600 }}>
            Laatste kans om je aan te melden voor het Euramax Tuinfeest!
          </p>
          <p style={{ color: '#6b4f1b', margin: 0, lineHeight: 1.65, textAlign: 'center' }}>
            Het tuinfeest vindt plaats op <strong>zaterdag 30 augustus 2025</strong>. Meld je aan vóór <strong>15 augustus</strong> via
            {' '}<a href="mailto:personeelsvereniging@euramax.eu" style={{ color: '#b45309', textDecoration: 'underline' }} aria-label="E-mail personeelsvereniging@euramax.eu">personeelsvereniging@euramax.eu</a> en geef aan met hoeveel personen je komt.
          </p>
          <Button
            style={{ alignSelf: 'center', background: '#d97706', borderRadius: 'var(--radius)', fontWeight: 600 }}
            onClick={() => setModalOpened(true)}
            aria-label="Volledig bericht over het tuinfeest openen"
          >
            Volledig bericht
          </Button>
        </div>
      </section>

      <Modal opened={modalOpened} onClose={() => setModalOpened(false)} title="Volledig Bericht" centered>
        <Text size="sm" style={{ marginBottom: 8 }}><b>Datum:</b> 12 augustus 2025</Text>
        <Text size="sm" style={{ marginBottom: 8 }}><b>Afzender:</b> personeelsvereniging@euramax.eu</Text>
        <Text size="sm" style={{ whiteSpace: 'pre-wrap', marginBottom: 16 }}>{fullMessage}</Text>
        <Text size="sm" style={{ marginBottom: 8 }}><b>Bijlagen:</b></Text>
        <Group gap="sm" wrap="wrap">
          <Button style={{ background: 'var(--brand)', color: '#fff', fontWeight: 600, borderRadius: 'var(--radius)' }} onClick={() => window.open('https://drive.google.com/file/d/14vWZ9PONtQnXmaHzAh7qZ7bxlCiu6Qzv/view?usp=sharing', '_blank')}>
            Flyer Tuinfeest 2025
          </Button>
        </Group>
        <div style={{ marginTop: 16 }}>
          <iframe
            src="/flayertuin.pdf"
            width="100%"
            height="320px"
            style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}
            title="Flyer Tuinfeest 2025"
          ></iframe>
        </div>
      </Modal>

      <section className="surface" aria-labelledby="linkedin-posts-heading">
        <div className="layout-stack layout-stack--tight">
          <h2 id="linkedin-posts-heading" className="section-title" style={{ textAlign: 'center' }}>
            LinkedIn Euramax berichten
          </h2>
          {loading ? (
            <LoadingSpinner message="Berichten laden..." />
          ) : posts.length === 0 ? (
            <div className="surface surface--muted" style={{ textAlign: 'center', padding: '1.5rem' }}>
              <Text style={{ color: 'var(--text-secondary)' }}>Geen berichten gevonden.</Text>
            </div>
          ) : (
            <div className="card-grid">
              {posts.map(post => (
                <article key={post.id} className="surface surface--muted" style={{ padding: '1.25rem' }}>
                  <h3 style={{ fontWeight: 600, color: 'var(--brand-700)', marginBottom: 6, fontSize: 'clamp(1.05rem, 0.3vw + 1rem, 1.2rem)' }}>
                    {post.title}
                  </h3>
                  <time dateTime={post.date} style={{ color: 'var(--text-secondary)', marginBottom: 6, display: 'block', fontSize: '0.95rem' }}>
                    {post.date}
                  </time>
                  <p style={{ marginBottom: 12, lineHeight: 1.55, color: 'var(--text-secondary)', fontSize: '0.98rem' }}>
                    {post.summary}
                  </p>
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost"
                    style={{ width: 'fit-content', paddingInline: '1.25rem' }}
                    aria-label={`Bekijk ${post.title} op LinkedIn (opent in nieuw venster)`}
                  >
                    Bekijk op LinkedIn
                  </a>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
