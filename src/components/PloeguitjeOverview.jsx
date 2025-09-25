/**
 * Intelligent Ploeguitje Overview System
 * Shows all submissions and intelligently selects winners
 */

import React, { useState, useEffect } from 'react';
import {
  Container,
  Stack,
  Group,
  Text,
  Button,
  Card,
  SimpleGrid,
  Badge,
  Alert,
  Modal,
  Title,
  Divider,
  Progress,
  ActionIcon,
  Tooltip,
  Table,
  ScrollArea,
  Paper,
  Center,
  Loader,
  Avatar,
  ThemeIcon
} from '@mantine/core';
import {
  IconTrophy,
  IconUsers,
  IconCalendarEvent,
  IconCoffee,
  IconToolsKitchen2,
  IconRefresh,
  IconEye,
  IconChartBar,
  IconDice,
  IconCrown,
  IconCheck,
  IconX,
  IconInfoCircle
} from '@tabler/icons-react';
import { 
  getAllSubmissions, 
  selectWinningOptions 
} from '../utils/invitationSystem';
import { glassmorphism, shadows, responsiveText } from '../utils/responsive';
import dayjs from 'dayjs';
import 'dayjs/locale/nl';

dayjs.locale('nl');

const PloeguitjeOverview = ({ onClose }) => {
  const [submissions, setSubmissions] = useState([]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState(false);
  const [error, setError] = useState('');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getAllSubmissions();
      setSubmissions(data);
    } catch (error) {
      console.error('Error loading submissions:', error);
      setError('Kon submissions niet laden');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectWinners = async () => {
    setSelecting(true);
    setError('');

    try {
      const result = await selectWinningOptions();
      setResults(result);
    } catch (error) {
      console.error('Error selecting winners:', error);
      setError('Kon winnaars niet selecteren');
    } finally {
      setSelecting(false);
    }
  };

  const getSubmissionStats = () => {
    if (submissions.length === 0) return null;

    const dateCount = {};
    const drinkCount = {};
    const foodCount = {};
    const dietaryCount = {};

    submissions.forEach(sub => {
      // Count dates
      sub.preferences.selectedDates?.forEach(date => {
        dateCount[date] = (dateCount[date] || 0) + 1;
      });

      // Count drinks
      if (sub.preferences.drinkPreference) {
        const drink = sub.preferences.drinkPreference;
        drinkCount[drink] = (drinkCount[drink] || 0) + 1;
      }

      // Count food
      if (sub.preferences.foodPreference) {
        const food = sub.preferences.foodPreference;
        foodCount[food] = (foodCount[food] || 0) + 1;
      }

      // Count dietary restrictions
      sub.preferences.dietaryRestrictions?.forEach(restriction => {
        dietaryCount[restriction] = (dietaryCount[restriction] || 0) + 1;
      });
    });

    return {
      totalSubmissions: submissions.length,
      dateCount,
      drinkCount,
      foodCount,
      dietaryCount,
      mostPopularDate: Object.entries(dateCount).sort((a, b) => b[1] - a[1])[0],
      mostPopularDrink: Object.entries(drinkCount).sort((a, b) => b[1] - a[1])[0],
      mostPopularFood: Object.entries(foodCount).sort((a, b) => b[1] - a[1])[0]
    };
  };

  const stats = getSubmissionStats();

  const formatDate = (dateString) => {
    return dayjs(dateString).format('dddd D MMMM');
  };

  const getDrinkEmoji = (drink) => {
    const emojiMap = {
      koffie: '☕',
      thee: '🍵',
      water: '💧',
      frisdrank: '🥤',
      bier: '🍺',
      wijn: '🍷',
      geen_voorkeur: '🤷‍♂️'
    };
    return emojiMap[drink] || '🥤';
  };

  const getFoodEmoji = (food) => {
    const emojiMap = {
      pizza: '🍕',
      bbq: '🔥',
      sandwich: '🥪',
      salade: '🥗',
      pasta: '🍝',
      grill: '🥩',
      vegetarisch: '🥬',
      geen_voorkeur: '🤷‍♂️'
    };
    return emojiMap[food] || '🍽️';
  };

  const renderStatsCards = () => {
    if (!stats) return null;

    return (
      <SimpleGrid cols={4} breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
        <Card p="md" sx={() => ({ ...glassmorphism(0.05, 8) })}>
          <Stack spacing="xs" align="center">
            <ThemeIcon size="lg" color="blue" variant="light">
              <IconUsers size={20} />
            </ThemeIcon>
            <Text size="xl" weight={700}>{stats.totalSubmissions}</Text>
            <Text size="sm" color="dimmed" ta="center">Inzendingen</Text>
          </Stack>
        </Card>

        <Card p="md" sx={() => ({ ...glassmorphism(0.05, 8) })}>
          <Stack spacing="xs" align="center">
            <ThemeIcon size="lg" color="green" variant="light">
              <IconCalendarEvent size={20} />
            </ThemeIcon>
            <Text size="sm" weight={600} ta="center">
              {stats.mostPopularDate ? formatDate(stats.mostPopularDate[0]) : 'N/A'}
            </Text>
            <Text size="xs" color="dimmed" ta="center">
              Populairste datum ({stats.mostPopularDate?.[1] || 0} stemmen)
            </Text>
          </Stack>
        </Card>

        <Card p="md" sx={() => ({ ...glassmorphism(0.05, 8) })}>
          <Stack spacing="xs" align="center">
            <ThemeIcon size="lg" color="orange" variant="light">
              <IconCoffee size={20} />
            </ThemeIcon>
            <Text size="sm" weight={600} ta="center">
              {getDrinkEmoji(stats.mostPopularDrink?.[0])} {stats.mostPopularDrink?.[0] || 'N/A'}
            </Text>
            <Text size="xs" color="dimmed" ta="center">
              Populairste drank ({stats.mostPopularDrink?.[1] || 0} stemmen)
            </Text>
          </Stack>
        </Card>

        <Card p="md" sx={() => ({ ...glassmorphism(0.05, 8) })}>
          <Stack spacing="xs" align="center">
            <ThemeIcon size="lg" color="red" variant="light">
              <IconToolsKitchen2 size={20} />
            </ThemeIcon>
            <Text size="sm" weight={600} ta="center">
              {getFoodEmoji(stats.mostPopularFood?.[0])} {stats.mostPopularFood?.[0] || 'N/A'}
            </Text>
            <Text size="xs" color="dimmed" ta="center">
              Populairste eten ({stats.mostPopularFood?.[1] || 0} stemmen)
            </Text>
          </Stack>
        </Card>
      </SimpleGrid>
    );
  };

  const renderWinnerCard = () => {
    if (!results) return null;

    return (
      <Card 
        p="xl" 
        sx={() => ({ 
          ...glassmorphism(0.08, 12),
          border: '2px solid rgba(255, 215, 0, 0.3)',
          background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.1), rgba(255, 193, 7, 0.05))'
        })}
      >
        <Stack spacing="lg">
          <Group position="center">
            <ThemeIcon size="xl" color="yellow" variant="light">
              <IconTrophy size={32} />
            </ThemeIcon>
            <Title order={2} color="orange.7">Winnende Combinatie!</Title>
          </Group>

          <SimpleGrid cols={3} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            {results.winningDate && (
              <div>
                <Group spacing="xs" mb="xs">
                  <IconCalendarEvent size={16} />
                  <Text weight={500}>Datum</Text>
                  {results.winningDate.method === 'random_tie_breaker' && (
                    <Tooltip label="Gekozen door loting">
                      <IconDice size={14} color="orange" />
                    </Tooltip>
                  )}
                </Group>
                <Text size="lg" weight={600} color="teal.7">
                  {formatDate(results.winningDate.option)}
                </Text>
                <Text size="xs" color="dimmed">
                  {results.winningDate.votes} stemmen
                </Text>
              </div>
            )}

            {results.winningDrink && (
              <div>
                <Group spacing="xs" mb="xs">
                  <IconCoffee size={16} />
                  <Text weight={500}>Drank</Text>
                  {results.winningDrink.method === 'random_tie_breaker' && (
                    <Tooltip label="Gekozen door loting">
                      <IconDice size={14} color="orange" />
                    </Tooltip>
                  )}
                </Group>
                <Text size="lg" weight={600} color="teal.7">
                  {getDrinkEmoji(results.winningDrink.option)} {results.winningDrink.option}
                </Text>
                <Text size="xs" color="dimmed">
                  {results.winningDrink.votes} stemmen
                </Text>
              </div>
            )}

            {results.winningFood && (
              <div>
                <Group spacing="xs" mb="xs">
                  <IconToolsKitchen2 size={16} />
                  <Text weight={500}>Eten</Text>
                  {results.winningFood.method === 'random_tie_breaker' && (
                    <Tooltip label="Gekozen door loting">
                      <IconDice size={14} color="orange" />
                    </Tooltip>
                  )}
                </Group>
                <Text size="lg" weight={600} color="teal.7">
                  {getFoodEmoji(results.winningFood.option)} {results.winningFood.option}
                </Text>
                <Text size="xs" color="dimmed">
                  {results.winningFood.votes} stemmen
                </Text>
              </div>
            )}
          </SimpleGrid>

          <Alert color="green" variant="light">
            <Text size="sm">
              🎉 De winnende combinatie is geselecteerd op basis van de meeste stemmen. 
              Bij gelijkspel wordt er willekeurig gekozen uit de populairste opties.
            </Text>
          </Alert>
        </Stack>
      </Card>
    );
  };

  const renderSubmissionsTable = () => {
    if (submissions.length === 0) return null;

    const rows = submissions.map((submission) => (
      <tr key={submission.id}>
        <td>
          <Group spacing="sm">
            <Avatar size="sm" color="teal">
              {submission.userId.charAt(0).toUpperCase()}
            </Avatar>
            <div>
              <Text size="sm" weight={500}>Gebruiker</Text>
              <Text size="xs" color="dimmed">{submission.userId.slice(-8)}</Text>
            </div>
          </Group>
        </td>
        <td>
          <Text size="sm">{submission.preferences.selectedDates?.length || 0} datums</Text>
        </td>
        <td>
          <Group spacing="xs">
            <Text size="xs">
              {getDrinkEmoji(submission.preferences.drinkPreference)}
            </Text>
            <Text size="sm">{submission.preferences.drinkPreference || 'Niet opgegeven'}</Text>
          </Group>
        </td>
        <td>
          <Group spacing="xs">
            <Text size="xs">
              {getFoodEmoji(submission.preferences.foodPreference)}
            </Text>
            <Text size="sm">{submission.preferences.foodPreference || 'Niet opgegeven'}</Text>
          </Group>
        </td>
        <td>
          <Text size="xs" color="dimmed">
            {dayjs(submission.submittedAt).format('DD/MM HH:mm')}
          </Text>
        </td>
        <td>
          <ActionIcon 
            size="sm" 
            variant="light"
            onClick={() => {
              setSelectedSubmission(submission);
              setShowDetailModal(true);
            }}
          >
            <IconEye size={14} />
          </ActionIcon>
        </td>
      </tr>
    ));

    return (
      <Card p="lg" sx={() => ({ ...glassmorphism(0.05, 8) })}>
        <Group position="apart" mb="md">
          <Title order={4}>Alle Inzendingen</Title>
          <Badge variant="light">{submissions.length} inzendingen</Badge>
        </Group>
        
        <ScrollArea>
          <Table verticalSpacing="sm" striped highlightOnHover>
            <thead>
              <tr>
                <th>Gebruiker</th>
                <th>Datums</th>
                <th>Drank</th>
                <th>Eten</th>
                <th>Ingediend</th>
                <th>Acties</th>
              </tr>
            </thead>
            <tbody>{rows}</tbody>
          </Table>
        </ScrollArea>
      </Card>
    );
  };

  if (loading) {
    return (
      <Container size="lg" py="xl">
        <Center style={{ minHeight: 400 }}>
          <Stack align="center" spacing="md">
            <Loader size="lg" />
            <Text>Laden van submissions...</Text>
          </Stack>
        </Center>
      </Container>
    );
  }

  return (
    <Container size="xl" py="xl">
      <Stack spacing="xl">
        {/* Header */}
        <Paper p="xl" sx={() => ({ ...glassmorphism(0.08, 16) })}>
          <Group position="apart" align="flex-start">
            <div>
              <Title order={1} mb="sm">
                🏆 Ploeguitje Overzicht
              </Title>
              <Text color="dimmed" size="lg">
                Bekijk alle inzendingen en selecteer de winnende combinatie
              </Text>
            </div>
            <Group spacing="sm">
              <ActionIcon 
                size="lg" 
                variant="light" 
                onClick={loadSubmissions}
                loading={loading}
              >
                <IconRefresh size={18} />
              </ActionIcon>
              {onClose && (
                <ActionIcon size="lg" variant="subtle" onClick={onClose}>
                  <IconX size={18} />
                </ActionIcon>
              )}
            </Group>
          </Group>
        </Paper>

        {/* Stats Cards */}
        {stats && renderStatsCards()}

        {/* Winner Selection */}
        {!results && submissions.length > 0 && (
          <Card p="lg" sx={() => ({ ...glassmorphism(0.05, 8) })}>
            <Group position="apart">
              <div>
                <Title order={4} mb="xs">Winnende Combinatie Selecteren</Title>
                <Text size="sm" color="dimmed">
                  Klik om automatisch de beste combinatie te selecteren op basis van alle stemmen
                </Text>
              </div>
              <Button
                onClick={handleSelectWinners}
                loading={selecting}
                leftIcon={<IconCrown size={16} />}
                size="lg"
                sx={(theme) => ({
                  background: `linear-gradient(135deg, ${theme.colors.orange[5]}, ${theme.colors.yellow[6]})`,
                  '&:hover': {
                    background: `linear-gradient(135deg, ${theme.colors.orange[6]}, ${theme.colors.yellow[7]})`
                  }
                })}
              >
                Selecteer Winnaars
              </Button>
            </Group>
          </Card>
        )}

        {/* Winner Results */}
        {results && renderWinnerCard()}

        {/* Submissions Table */}
        {renderSubmissionsTable()}

        {submissions.length === 0 && (
          <Alert color="blue" variant="light">
            <Group spacing="md">
              <IconInfoCircle size={24} />
              <div>
                <Text weight={500}>Nog geen inzendingen</Text>
                <Text size="sm">
                  Er zijn nog geen voorkeuren ingediend. Deel de uitnodigingslink om mensen uit te nodigen!
                </Text>
              </div>
            </Group>
          </Alert>
        )}

        {error && (
          <Alert color="red" onClose={() => setError('')} withCloseButton>
            {error}
          </Alert>
        )}
      </Stack>

      {/* Detail Modal */}
      <Modal
        opened={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="Inzending Details"
        size="lg"
      >
        {selectedSubmission && (
          <Stack spacing="md">
            <Group position="apart">
              <Text weight={500}>Gebruiker ID:</Text>
              <Text>{selectedSubmission.userId}</Text>
            </Group>
            
            <div>
              <Text weight={500} mb="xs">Geselecteerde Datums:</Text>
              <Group spacing="xs">
                {selectedSubmission.preferences.selectedDates?.map(date => (
                  <Badge key={date} variant="light" color="blue">
                    {formatDate(date)}
                  </Badge>
                )) || <Text size="sm" color="dimmed">Geen datums geselecteerd</Text>}
              </Group>
            </div>

            <Group position="apart">
              <Text weight={500}>Drank voorkeur:</Text>
              <Text>
                {getDrinkEmoji(selectedSubmission.preferences.drinkPreference)} {selectedSubmission.preferences.drinkPreference || 'Niet opgegeven'}
              </Text>
            </Group>

            <Group position="apart">
              <Text weight={500}>Eten voorkeur:</Text>
              <Text>
                {getFoodEmoji(selectedSubmission.preferences.foodPreference)} {selectedSubmission.preferences.foodPreference || 'Niet opgegeven'}
              </Text>
            </Group>

            {selectedSubmission.preferences.dietaryRestrictions?.length > 0 && (
              <div>
                <Text weight={500} mb="xs">Dieetwensen:</Text>
                <Group spacing="xs">
                  {selectedSubmission.preferences.dietaryRestrictions.map(restriction => (
                    <Badge key={restriction} variant="outline" size="sm">
                      {restriction}
                    </Badge>
                  ))}
                </Group>
              </div>
            )}

            {selectedSubmission.preferences.additionalComments && (
              <div>
                <Text weight={500} mb="xs">Opmerkingen:</Text>
                <Text size="sm" style={{ 
                  background: 'rgba(0, 0, 0, 0.05)', 
                  padding: '8px 12px', 
                  borderRadius: '6px' 
                }}>
                  {selectedSubmission.preferences.additionalComments}
                </Text>
              </div>
            )}

            <Group position="apart">
              <Text weight={500}>Ingediend op:</Text>
              <Text size="sm">{dayjs(selectedSubmission.submittedAt).format('DD MMMM YYYY, HH:mm')}</Text>
            </Group>
          </Stack>
        )}
      </Modal>
    </Container>
  );
};

export default PloeguitjeOverview;