import React, { useState, useEffect } from 'react';
import { 
  Paper, 
  Text, 
  Button, 
  Group, 
  Stack, 
  SimpleGrid, 
  Card, 
  Badge,
  Center,
  Anchor,
  ActionIcon
} from '@mantine/core';
import { 
  IconUsers, 
  IconCalendar, 
  IconHeart, 
  IconTrendingUp,
  IconExternalLink,
  IconArrowRight,
  IconSparkles
} from '@tabler/icons-react';
import Container from './layout/Container';

const fetchLinkedInPosts = async () => {
  // Simulate fetching posts with enhanced data
  return [
    {
      id: 1,
      title: 'Euramax wint innovatieprijs 2025!',
      url: 'https://www.linkedin.com/company/euramax/posts/1',
      date: '2025-08-20',
      summary: 'Euramax is erkend voor zijn innovatieve oplossingen in de metaalindustrie.',
      category: 'Awards'
    },
    {
      id: 2,
      title: 'Nieuwe productlancering: ColorMax Pro',
      url: 'https://www.linkedin.com/company/euramax/posts/2',
      date: '2025-08-15',
      summary: 'Introductie van ColorMax Pro, de volgende generatie coil coating technologie.',
      category: 'Product'
    },
    {
      id: 3,
      title: 'Team Building Success Stories',
      url: 'https://www.linkedin.com/company/euramax/posts/3',
      date: '2025-08-10',
      summary: 'Ontdek hoe onze teams sterker worden door samen te werken.',
      category: 'Team'
    }
  ];
};

export default function EnhancedHomepage({ 
  onEmailLogin, 
  onPloeguitje
}) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLinkedInPosts().then(data => {
      setPosts(data);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, []);

  const features = [
    {
      icon: IconUsers,
      title: 'Team Verbindingen',
      description: 'Verbind met je collega\'s en bouw sterke teamrelaties op.',
      color: 'var(--brand-500)'
    },
    {
      icon: IconCalendar,
      title: 'Activiteiten Plannen',
      description: 'Organiseer leuke uitjes en evenementen voor je team.',
      color: 'var(--info)'
    },
    {
      icon: IconHeart,
      title: 'Voorkeuren Delen',
      description: 'Deel je interesses en ontdek wat je team leuk vindt.',
      color: 'var(--error)'
    }
  ];

  return (
    <div style={{ background: 'linear-gradient(135deg, var(--brand-50), var(--bg))', minHeight: '100vh' }}>
      <Container size="xl">
        <Stack gap="3xl" style={{ paddingTop: 'var(--spacing-4xl)', paddingBottom: 'var(--spacing-4xl)' }}>
          {/* Hero Section */}
          <Center>
            <Paper 
              className="card"
              style={{ 
                padding: 'var(--spacing-4xl)', 
                textAlign: 'center',
                maxWidth: 800,
                background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)'
              }}
            >
              <Stack gap="xl" align="center">
                <div 
                  style={{ 
                    width: 100, 
                    height: 100, 
                    borderRadius: '50%', 
                    background: 'linear-gradient(135deg, var(--brand-400), var(--brand-600))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 32px rgba(0,130,110,0.2)'
                  }}
                >
                  <IconSparkles size={40} color="white" />
                </div>
                
                <div>
                  <Text 
                    size="3rem" 
                    style={{ 
                      fontWeight: 700, 
                      color: 'var(--text)',
                      marginBottom: 'var(--spacing-md)',
                      background: 'linear-gradient(135deg, var(--brand-600), var(--brand-400))',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text'
                    }}
                  >
                    Eurmax Ploeguitje
                  </Text>
                  <Text 
                    size="xl" 
                    style={{ 
                      color: 'var(--text-secondary)',
                      lineHeight: 1.6,
                      maxWidth: 600,
                      margin: '0 auto'
                    }}
                  >
                    Verbind met je team, plan geweldige activiteiten en maak onvergetelijke herinneringen samen.
                  </Text>
                </div>

                <Group gap="md" wrap="wrap" justify="center">
                  <Button 
                    size="lg"
                    style={{
                      background: 'linear-gradient(135deg, var(--brand-500), var(--brand-600))',
                      border: 'none',
                      padding: 'var(--spacing-md) var(--spacing-2xl)',
                      fontSize: 'var(--font-size-lg)',
                      fontWeight: 600,
                      boxShadow: '0 4px 16px rgba(0,130,110,0.3)',
                      transition: 'all 0.3s ease'
                    }}
                    rightSection={<IconArrowRight size={20} />}
                    onClick={onPloeguitje}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 8px 24px rgba(0,130,110,0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 16px rgba(0,130,110,0.3)';
                    }}
                  >
                    Start Ploeguitje
                  </Button>
                  
                  <Button 
                    variant="outline"
                    size="lg"
                    style={{
                      borderColor: 'var(--brand-400)',
                      color: 'var(--brand-600)',
                      padding: 'var(--spacing-md) var(--spacing-2xl)',
                      fontSize: 'var(--font-size-lg)',
                      fontWeight: 600
                    }}
                    onClick={onEmailLogin}
                  >
                    Email Inloggen
                  </Button>
                </Group>
              </Stack>
            </Paper>
          </Center>

          {/* Features Section */}
          <div>
            <Text 
              size="2xl" 
              style={{ 
                textAlign: 'center', 
                fontWeight: 600, 
                color: 'var(--text)',
                marginBottom: 'var(--spacing-2xl)' 
              }}
            >
              Waarom Ploeguitje?
            </Text>
            
            <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <Card
                    key={index}
                    className="card"
                    style={{
                      padding: 'var(--spacing-2xl)',
                      textAlign: 'center',
                      background: 'var(--bg-secondary)',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,130,110,0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '';
                    }}
                  >
                    <Stack gap="md" align="center">
                      <div 
                        style={{ 
                          width: 60, 
                          height: 60, 
                          borderRadius: '50%', 
                          background: `${feature.color}20`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Icon size={28} color={feature.color} />
                      </div>
                      
                      <div>
                        <Text 
                          size="lg" 
                          style={{ 
                            fontWeight: 600, 
                            color: 'var(--text)',
                            marginBottom: 'var(--spacing-sm)' 
                          }}
                        >
                          {feature.title}
                        </Text>
                        <Text 
                          size="sm" 
                          style={{ 
                            color: 'var(--text-secondary)',
                            lineHeight: 1.5
                          }}
                        >
                          {feature.description}
                        </Text>
                      </div>
                    </Stack>
                  </Card>
                );
              })}
            </SimpleGrid>
          </div>

          {/* News Section */}
          {!loading && posts.length > 0 && (
            <div>
              <Group justify="space-between" align="center" style={{ marginBottom: 'var(--spacing-2xl)' }}>
                <Text 
                  size="2xl" 
                  style={{ 
                    fontWeight: 600, 
                    color: 'var(--text)' 
                  }}
                >
                  Laatste Nieuws
                </Text>
                <ActionIcon
                  variant="subtle"
                  size="lg"
                  style={{ color: 'var(--brand-600)' }}
                >
                  <IconTrendingUp size={24} />
                </ActionIcon>
              </Group>
              
              <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }} spacing="lg">
                {posts.map((post) => (
                  <Card
                    key={post.id}
                    className="card"
                    style={{
                      padding: 'var(--spacing-xl)',
                      height: '100%',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <Stack gap="md" justify="space-between" style={{ height: '100%' }}>
                      <div>
                        <Group justify="space-between" align="flex-start" style={{ marginBottom: 'var(--spacing-sm)' }}>
                          <Badge 
                            variant="light" 
                            color="var(--brand-600)"
                            size="sm"
                          >
                            {post.category}
                          </Badge>
                          <Text 
                            size="xs" 
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {new Date(post.date).toLocaleDateString('nl-NL')}
                          </Text>
                        </Group>
                        
                        <Text 
                          size="lg" 
                          style={{ 
                            fontWeight: 600, 
                            color: 'var(--text)',
                            marginBottom: 'var(--spacing-sm)' 
                          }}
                        >
                          {post.title}
                        </Text>
                        
                        <Text 
                          size="sm" 
                          style={{ 
                            color: 'var(--text-secondary)',
                            lineHeight: 1.5
                          }}
                        >
                          {post.summary}
                        </Text>
                      </div>
                      
                      <Anchor
                        href={post.url}
                        target="_blank"
                        style={{
                          color: 'var(--brand-600)',
                          textDecoration: 'none',
                          fontWeight: 500,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 'var(--spacing-xs)'
                        }}
                      >
                        Lees meer
                        <IconExternalLink size={16} />
                      </Anchor>
                    </Stack>
                  </Card>
                ))}
              </SimpleGrid>
            </div>
          )}
        </Stack>
      </Container>
    </div>
  );
}