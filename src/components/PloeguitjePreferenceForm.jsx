/**
 * Ploeguitje Preference Submission Form
 * Allows users to select dates, drinks, food, and submit preferences
 */

import React, { useState, useEffect } from 'react';
import {
  Paper,
  Stack,
  Group,
  Text,
  Button,
  Card,
  SimpleGrid,
  Badge,
  TextInput,
  Textarea,
  Alert,
  Modal,
  MultiSelect,
  Select,
  Title,
  Divider,
  Checkbox,
  ActionIcon,
  Tooltip,
  Progress
} from '@mantine/core';
import {
  IconCalendarEvent,
  IconCoffee,
  IconToolsKitchen2,
  IconSend,
  IconCheck,
  IconAlertTriangle,
  IconUser,
  IconMail,
  IconX,
  IconRefresh,
  IconHeart
} from '@tabler/icons-react';
import { DatePickerInput } from '@mantine/dates';
import dayjs from 'dayjs';
import 'dayjs/locale/nl';
import { submitPreferences, createPersonalAccount, checkUserExists } from '../utils/invitationSystem';
import { glassmorphism, shadows, responsiveText } from '../utils/responsive';

dayjs.locale('nl');

const PloeguitjePreferenceForm = ({ 
  user, 
  onSubmissionComplete, 
  onClose 
}) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form data
  const [selectedDates, setSelectedDates] = useState([]);
  const [drinkPreference, setDrinkPreference] = useState('');
  const [foodPreference, setFoodPreference] = useState('');
  const [dietaryRestrictions, setDietaryRestrictions] = useState([]);
  const [additionalComments, setAdditionalComments] = useState('');

  // Personal account creation
  const [showAccountCreation, setShowAccountCreation] = useState(false);
  const [accountEmail, setAccountEmail] = useState(user?.email || '');
  const [accountPreferences, setAccountPreferences] = useState({
    emailUpdates: true,
    notifications: true
  });

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  const drinkOptions = [
    { value: 'koffie', label: 'Koffie ☕' },
    { value: 'thee', label: 'Thee 🍵' },
    { value: 'water', label: 'Water 💧' },
    { value: 'frisdrank', label: 'Frisdrank 🥤' },
    { value: 'bier', label: 'Bier 🍺' },
    { value: 'wijn', label: 'Wijn 🍷' },
    { value: 'geen_voorkeur', label: 'Geen voorkeur' }
  ];

  const foodOptions = [
    { value: 'pizza', label: 'Pizza 🍕' },
    { value: 'bbq', label: 'Barbecue 🔥' },
    { value: 'sandwich', label: 'Lunch/Sandwiches 🥪' },
    { value: 'salade', label: 'Salade 🥗' },
    { value: 'pasta', label: 'Pasta 🍝' },
    { value: 'grill', label: 'Grill 🥩' },
    { value: 'vegetarisch', label: 'Vegetarisch 🥬' },
    { value: 'geen_voorkeur', label: 'Geen voorkeur' }
  ];

  const dietaryOptions = [
    { value: 'vegetarisch', label: 'Vegetarisch' },
    { value: 'veganistisch', label: 'Veganistisch' },
    { value: 'glutenvrij', label: 'Glutenvrij' },
    { value: 'lactosevrij', label: 'Lactosevrij' },
    { value: 'halal', label: 'Halal' },
    { value: 'kosher', label: 'Kosher' },
    { value: 'noten_allergie', label: 'Noten allergie' }
  ];

  // Generate suggested dates (next 30 days, weekdays only)
  const generateSuggestedDates = () => {
    const dates = [];
    const start = dayjs().add(1, 'day');
    
    for (let i = 0; i < 60; i++) {
      const date = start.add(i, 'day');
      // Only weekdays
      if (date.day() !== 0 && date.day() !== 6) {
        dates.push(date.toDate());
      }
      if (dates.length >= 20) break;
    }
    
    return dates;
  };

  const suggestedDates = generateSuggestedDates();

  const handleDateSelection = (dates) => {
    setSelectedDates(dates);
  };

  const canProceedToStep = (stepNumber) => {
    switch (stepNumber) {
      case 2:
        return selectedDates.length > 0;
      case 3:
        return drinkPreference && foodPreference;
      default:
        return true;
    }
  };

  const handleSubmitPreferences = async () => {
    if (!canProceedToStep(3)) {
      setError('Vul alle vereiste velden in');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const preferences = {
        selectedDates: selectedDates.map(date => dayjs(date).format('YYYY-MM-DD')),
        drinkPreference,
        foodPreference,
        dietaryRestrictions,
        additionalComments
      };

      const result = await submitPreferences(user.id, preferences);
      
      if (result.success) {
        setSuccess('Voorkeuren succesvol opgeslagen!');
        
        // Check if user wants to create personal account and is temporary
        if (user.isTemporary && !user.hasPersonalAccount) {
          setTimeout(() => {
            setShowAccountCreation(true);
          }, 1500);
        } else {
          setTimeout(() => {
            onSubmissionComplete(result.submission);
          }, 2000);
        }
      }
    } catch (error) {
      console.error('Submission error:', error);
      setError(error.message || 'Er is een fout opgetreden bij het opslaan van je voorkeuren');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = async () => {
    if (!accountEmail.trim()) {
      setError('Vul een geldig email adres in');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await createPersonalAccount(user.id, {
        email: accountEmail,
        preferences: accountPreferences
      });

      setSuccess('Persoonlijk account succesvol aangemaakt!');
      setTimeout(() => {
        onSubmissionComplete(null, { accountCreated: true });
      }, 2000);
    } catch (error) {
      console.error('Account creation error:', error);
      setError(error.message || 'Er is een fout opgetreden bij het aanmaken van je account');
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <Stack spacing="lg">
      <div>
        <Group position="apart" mb="md">
          <Title order={3}>Wanneer kun je? 📅</Title>
          <Badge variant="light" color="teal">Stap 1 van 3</Badge>
        </Group>
        <Text color="dimmed" size="sm" mb="lg">
          Selecteer alle datums waarop je beschikbaar bent voor de ploeguitje.
        </Text>
      </div>

      <DatePickerInput
        type="multiple"
        label="Beschikbare datums"
        placeholder="Klik om datums te selecteren"
        value={selectedDates}
        onChange={handleDateSelection}
        minDate={dayjs().add(1, 'day').toDate()}
        maxDate={dayjs().add(3, 'month').toDate()}
        locale="nl"
        size="md"
        clearable
        icon={<IconCalendarEvent size={16} />}
      />

      <Alert color="blue" variant="light">
        <Text size="sm">
          💡 Tip: Selecteer meerdere datums om de kans te vergroten dat er een datum wordt gevonden die voor iedereen werkt.
        </Text>
      </Alert>

      <Text size="sm" color="dimmed">
        Geselecteerd: {selectedDates.length} datum{selectedDates.length !== 1 ? 's' : ''}
      </Text>

      <Group position="right" mt="xl">
        <Button
          onClick={() => setStep(2)}
          disabled={!canProceedToStep(2)}
          rightIcon={<IconCheck size={16} />}
        >
          Volgende
        </Button>
      </Group>
    </Stack>
  );

  const renderStep2 = () => (
    <Stack spacing="lg">
      <div>
        <Group position="apart" mb="md">
          <Title order={3}>Wat wil je drinken & eten? 🍽️</Title>
          <Badge variant="light" color="teal">Stap 2 van 3</Badge>
        </Group>
        <Text color="dimmed" size="sm" mb="lg">
          Geef je voorkeuren aan voor drank en eten tijdens de ploeguitje.
        </Text>
      </div>

      <SimpleGrid cols={2} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
        <Card p="lg" sx={() => ({ ...glassmorphism(0.05, 8) })}>
          <Stack spacing="md">
            <Group spacing="xs">
              <IconCoffee size={20} />
              <Text weight={500}>Drank voorkeur</Text>
            </Group>
            <Select
              placeholder="Selecteer je drankvoorkeur"
              data={drinkOptions}
              value={drinkPreference}
              onChange={setDrinkPreference}
              searchable
              clearable
            />
          </Stack>
        </Card>

        <Card p="lg" sx={() => ({ ...glassmorphism(0.05, 8) })}>
          <Stack spacing="md">
            <Group spacing="xs">
              <IconToolsKitchen2 size={20} />
              <Text weight={500}>Eten voorkeur</Text>
            </Group>
            <Select
              placeholder="Selecteer je eetvoorkeur"
              data={foodOptions}
              value={foodPreference}
              onChange={setFoodPreference}
              searchable
              clearable
            />
          </Stack>
        </Card>
      </SimpleGrid>

      <div>
        <Text weight={500} mb="sm">Dieetwensen & allergieën (optioneel)</Text>
        <MultiSelect
          placeholder="Selecteer indien van toepassing"
          data={dietaryOptions}
          value={dietaryRestrictions}
          onChange={setDietaryRestrictions}
          searchable
        />
      </div>

      <Group position="apart" mt="xl">
        <Button variant="subtle" onClick={() => setStep(1)}>
          Vorige
        </Button>
        <Button
          onClick={() => setStep(3)}
          disabled={!canProceedToStep(3)}
          rightIcon={<IconCheck size={16} />}
        >
          Volgende
        </Button>
      </Group>
    </Stack>
  );

  const renderStep3 = () => (
    <Stack spacing="lg">
      <div>
        <Group position="apart" mb="md">
          <Title order={3}>Aanvullende opmerkingen ✨</Title>
          <Badge variant="light" color="teal">Stap 3 van 3</Badge>
        </Group>
        <Text color="dimmed" size="sm" mb="lg">
          Voeg eventuele opmerkingen toe en bevestig je voorkeuren.
        </Text>
      </div>

      <Textarea
        label="Opmerkingen (optioneel)"
        placeholder="Eventuele aanvullende wensen, opmerkingen of suggesties..."
        value={additionalComments}
        onChange={(e) => setAdditionalComments(e.target.value)}
        minRows={3}
        maxRows={6}
      />

      <Card p="lg" sx={() => ({ 
        ...glassmorphism(0.05, 8),
        border: '1px solid rgba(0, 130, 110, 0.2)'
      })}>
        <Stack spacing="sm">
          <Text weight={500}>Samenvatting van je voorkeuren:</Text>
          <Group spacing="lg">
            <div>
              <Text size="sm" color="dimmed">Datums:</Text>
              <Text size="sm">{selectedDates.length} geselecteerd</Text>
            </div>
            <div>
              <Text size="sm" color="dimmed">Drank:</Text>
              <Text size="sm">{drinkOptions.find(d => d.value === drinkPreference)?.label || 'Niet geselecteerd'}</Text>
            </div>
            <div>
              <Text size="sm" color="dimmed">Eten:</Text>
              <Text size="sm">{foodOptions.find(f => f.value === foodPreference)?.label || 'Niet geselecteerd'}</Text>
            </div>
          </Group>
          {dietaryRestrictions.length > 0 && (
            <div>
              <Text size="sm" color="dimmed">Dieetwensen:</Text>
              <Group spacing="xs">
                {dietaryRestrictions.map(restriction => (
                  <Badge key={restriction} size="sm" variant="light">
                    {dietaryOptions.find(d => d.value === restriction)?.label}
                  </Badge>
                ))}
              </Group>
            </div>
          )}
        </Stack>
      </Card>

      <Group position="apart" mt="xl">
        <Button variant="subtle" onClick={() => setStep(2)}>
          Vorige
        </Button>
        <Button
          onClick={handleSubmitPreferences}
          loading={loading}
          rightIcon={<IconSend size={16} />}
          size="md"
          sx={(theme) => ({
            background: `linear-gradient(135deg, ${theme.colors.teal[5]}, ${theme.colors.teal[7]})`,
            '&:hover': {
              background: `linear-gradient(135deg, ${theme.colors.teal[6]}, ${theme.colors.teal[8]})`
            }
          })}
        >
          Voorkeuren Opslaan
        </Button>
      </Group>
    </Stack>
  );

  return (
    <>
      <Paper
        p="xl"
        sx={() => ({
          ...glassmorphism(0.08, 16),
          border: '1px solid rgba(255, 255, 255, 0.2)',
          maxWidth: 800,
          margin: '0 auto'
        })}
      >
        <Stack spacing="xl">
          <div>
            <Group position="apart" align="flex-start">
              <div>
                <Title order={2} mb="xs">Ploeguitje Voorkeuren</Title>
                <Text color="dimmed">Hallo {user?.name}! Laat ons weten wat je voorkeur is.</Text>
              </div>
              {onClose && (
                <ActionIcon onClick={onClose} variant="subtle">
                  <IconX size={16} />
                </ActionIcon>
              )}
            </Group>
            <Progress value={progress} mt="md" size="sm" />
          </div>

          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}

          {error && (
            <Alert 
              icon={<IconAlertTriangle size="1rem" />} 
              color="red"
              onClose={() => setError('')}
              withCloseButton
            >
              {error}
            </Alert>
          )}

          {success && (
            <Alert 
              icon={<IconCheck size="1rem" />} 
              color="green"
            >
              {success}
            </Alert>
          )}
        </Stack>
      </Paper>

      {/* Personal Account Creation Modal */}
      <Modal
        opened={showAccountCreation}
        onClose={() => setShowAccountCreation(false)}
        title="Persoonlijk Account Aanmaken"
        centered
      >
        <Stack spacing="md">
          <Alert color="blue" variant="light">
            <Text size="sm">
              Wil je een persoonlijk account aanmaken? Dan kun je in de toekomst eenvoudig inloggen en je voorkeuren beheren.
            </Text>
          </Alert>

          <TextInput
            label="Email adres"
            placeholder="je.email@voorbeeld.com"
            value={accountEmail}
            onChange={(e) => setAccountEmail(e.target.value)}
            type="email"
            required
            icon={<IconMail size={16} />}
          />

          <Stack spacing="xs">
            <Checkbox
              label="Email updates ontvangen"
              checked={accountPreferences.emailUpdates}
              onChange={(e) => setAccountPreferences(prev => ({
                ...prev,
                emailUpdates: e.currentTarget.checked
              }))}
            />
            <Checkbox
              label="Notificaties inschakelen"
              checked={accountPreferences.notifications}
              onChange={(e) => setAccountPreferences(prev => ({
                ...prev,
                notifications: e.currentTarget.checked
              }))}
            />
          </Stack>

          <Group position="apart" mt="lg">
            <Button 
              variant="subtle" 
              onClick={() => {
                setShowAccountCreation(false);
                onSubmissionComplete(null, { skippedAccount: true });
              }}
            >
              Overslaan
            </Button>
            <Button
              onClick={handleCreateAccount}
              loading={loading}
              rightIcon={<IconUser size={16} />}
            >
              Account Aanmaken
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
};

export default PloeguitjePreferenceForm;