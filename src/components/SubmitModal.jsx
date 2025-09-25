import React, { useState, useMemo } from 'react';
import { ACTIVITIES, validateActivityInput } from '../activities';
import DatePickerNL from './DatePickerNL';
import { DateInput } from '@mantine/dates';
import { 
  Container, 
  Paper, 
  Text, 
  TextInput, 
  Button, 
  ActionIcon,
  Modal,
  Autocomplete,
  List,
  Alert,
  SimpleGrid,
  Stack,
  Group
} from '@mantine/core';
import { IconX, IconArrowLeft, IconCalendar, IconLogout } from '@tabler/icons-react';
import SetPin from './SetPin';

export default function SubmitModal({ user, onSubmit, onClose, initial }) {
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [submissionData, setSubmissionData] = useState(null);
  const activitySuggestions = {
    eat: [
      'pizza hut', 'domino\'s pizza', 'steakhouse', 'sushi bar', 'burger king',
      'restaurant italia', 'grieks restaurant', 'chinees restaurant', 'mcdonalds',
      'kfc', 'subway', 'tapas restaurant', 'turks restaurant', 'thais restaurant',
      'indiaas restaurant', 'bistro', 'pannenkoekenhuis', 'wok restaurant'
    ],
    drink: [
      'irish pub', 'cafe central', 'bar bodega', 'sports bar', 'cocktail bar',
      'grand cafe', 'biercafe', 'wijnbar', 'koffiehuis', 'thee salon',
      'loungebar', 'cafe restaurant', 'strandpaviljoen', 'bruine kroeg'
    ],
    fun: [
      'paintball arena', 'kartbaan', 'bowling center', 'escape room', 'lasergame',
      'klimpark', 'zwembad', 'bioscoop', 'arcade', 'minigolf',
      'bowlingbaan', 'gamecenter', 'indoor skydiving', 'sportcentrum',
      'pretpark', 'dierentuin', 'boerengolf', 'poolcenter', 'lasertag'
    ]
  };

  function handleSearch(type, query) {
    if (!query) return [];
    return activitySuggestions[type]
      .filter(activity => activity.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 5);
  }

  const [showCalendar, setShowCalendar] = useState(false);
  const formatDate = d => d ? d.toLocaleDateString('nl-NL', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
  const [date, setDate] = useState(initial?.date ? new Date(initial.date) : null);
  const [inputs, setInputs] = useState({
    eat: initial?.eat || '',
    drink: initial?.drink || '',
    fun: initial?.fun || ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDateSelect = (newDate) => {
    setDate(newDate);
    setShowCalendar(false);
  };

  const handleSubmit = () => {
    setErrors({});
    setIsSubmitting(true);

    try {
      // Validate date
      if (!date) {
        setErrors(prev => ({ ...prev, date: 'Kies een datum' }));
        setIsSubmitting(false);
        return;
      }

      // Validate activities
      const validationResult = validateActivityInput({ 
        ...inputs,
        date,
        eat: inputs.eat || '',
        drink: inputs.drink || '',
        fun: inputs.fun || ''
      });

      if (validationResult.error) {
        if (validationResult.error.includes('Eten')) {
          setErrors(prev => ({ ...prev, eat: validationResult.error }));
        } else if (validationResult.error.includes('Drinken')) {
          setErrors(prev => ({ ...prev, drink: validationResult.error }));
        } else if (validationResult.error.includes('Activiteit')) {
          setErrors(prev => ({ ...prev, fun: validationResult.error }));
        } else {
          setErrors(prev => ({ ...prev, general: validationResult.error }));
        }
        setIsSubmitting(false);
        return;
      }

      // Check if it's the user's first submission (and not admin)
      const data = { ...inputs, date };
      if (!initial && !user.isAdmin && !user.pin) {
        // Store data temporarily and show PIN dialog
        setSubmissionData(data);
        setShowPinDialog(true);
      } else {
        // Submit directly if validation passes
        onSubmit(data);
      }
      setErrors({});
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Er is iets misgegaan bij het opslaan. Probeer het opnieuw.';
      setErrors({ general: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Allowed dates logic: Friday, Saturday, Sunday for 6-14 and 14-22; Saturday/Sunday for 22-6; repeat every 4 weeks
  const allowedDates = useMemo(() => {
    const today = new Date();
    const year = today.getFullYear();
    const nowWeek = getWeek(today);
    const shiftPattern = ['6-14', '22-6', '14-22', '6-14'];
    const allowed = [];
    for (let w = 0; w < 20; w++) { // Next 20 weeks
      const weekNum = nowWeek + w;
      const shiftType = shiftPattern[w % shiftPattern.length];
      if (shiftType === '6-14' || shiftType === '14-22') {
        // Friday, Saturday, Sunday allowed
        for (let d = 5; d <= 7; d++) {
          const date = getDateOfISOWeekDay(year, weekNum, d);
          if (date >= today) allowed.push(date.toDateString());
        }
      } else if (shiftType === '22-6') {
        // Only Saturday, Sunday allowed
        for (let d = 6; d <= 7; d++) {
          const date = getDateOfISOWeekDay(year, weekNum, d);
          if (date >= today) allowed.push(date.toDateString());
        }
      }
    }
    return allowed;
  }, []);

  function getWeek(date) {
    date = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(),0,1));
    return Math.ceil((((date - yearStart) / 86400000) + 1)/7);
  }
  function getDateOfISOWeekDay(year, week, day) {
    const simple = new Date(year, 0, 1 + (week - 1) * 7);
    const dow = simple.getDay();
    let ISOweekStart = simple;
    if (dow <= 4)
      ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
    else
      ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
    ISOweekStart.setDate(ISOweekStart.getDate() + (day - 1));
    return ISOweekStart;
  }

  const isAllowedDate = date => allowedDates.includes(date.toDateString());

  return (
    <Paper 
      elevation={3} 
      sx={{
        bgcolor: 'background.paper',
        borderRadius: { xs: 2, sm: 4 },
        p: { xs: '1rem', sm: '1.5rem' },
        width: '100%',
        mx: 'auto',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Back button and close button */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <IconButton onClick={onClose} sx={{ color: '#00826e' }}>
          <ArrowBackIcon />
        </IconButton>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton 
            onClick={() => {
              // Clear the user cookie
              document.cookie = 'euramax_user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
              onClose();
            }} 
            sx={{ 
              color: '#d32f2f',
              '&:hover': {
                backgroundColor: 'rgba(211, 47, 47, 0.04)'
              }
            }}
            title="Uitloggen"
          >
            <LogoutIcon />
          </IconButton>
          <IconButton onClick={onClose} sx={{ color: '#00826e' }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Title and user */}
      <Typography 
        variant="h5" 
        sx={{ 
          color: '#00826e', 
          mb: 1, 
          textAlign: 'center', 
          fontWeight: 700,
          fontSize: { xs: '1.2rem', sm: '1.5rem' }
        }}
      >
        Voorkeuren Invullen
      </Typography>
      <Typography 
        variant="h6" 
        sx={{ 
          textAlign: 'center', 
          mb: 2, 
          color: '#00826e',
          fontSize: { xs: '0.9rem', sm: '1.1rem' }
        }}
      >
        voor: {user.name}
      </Typography>

      {/* Date Selection */}
      <Box sx={{ mb: 2, position: 'relative' }}>
        <Button
          variant="outlined"
          color={errors.date ? 'error' : 'primary'}
          fullWidth
          startIcon={<CalendarMonthIcon />}
          onClick={() => setShowCalendar(!showCalendar)}
          sx={{ 
            p: { xs: 1, sm: 1.2 },
            textTransform: 'none',
            fontSize: { xs: '0.9rem', sm: '1rem' },
            borderColor: '#00826e',
            color: '#00826e',
            '&:hover': {
              borderColor: '#006f5c',
              bgcolor: 'rgba(0,130,110,0.08)'
            }
          }}
        >
          {date ? formatDate(date) : 'Kies Datum'}
        </Button>
        {errors.date && (
          <Typography 
            variant="caption" 
            color="error" 
            sx={{ 
              display: 'block', 
              mt: 1, 
              textAlign: 'left',
              textTransform: 'none'
            }}
          >
            {errors.date}
          </Typography>
        )}
        {showCalendar && (
          <Box 
            sx={{ 
              position: 'absolute',
              top: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 10,
              mt: 1
            }}
          >
            <DatePicker
              selected={date}
              onChange={handleDateSelect}
              inline
              filterDate={isAllowedDate}
              calendarClassName="euramax-datepicker"
            />
          </Box>
        )}
      </Box>

      {/* Section headers */}
      <Box sx={{ width: '100%', mb: 2 }}>
        <Box sx={{ 
          display: 'flex', 
          gap: { xs: 1, sm: 2 },
          mb: 2,
          flexDirection: { xs: 'column', sm: 'row' }
        }}>
          {ACTIVITIES.map((act, index) => (
            <Box 
              key={act.key}
              sx={{
                flex: 1,
                p: 1,
                textAlign: 'center',
                bgcolor: 'rgba(0,130,110,0.08)',
                borderRadius: 2,
                color: '#00826e',
                position: 'relative'
              }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: { xs: '0.8rem', sm: '1rem' } }}>
                {index + 1}. {act.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Activity inputs */}
      <Box sx={{ width: '100%' }}>
        {ACTIVITIES.map((act) => (
          <Box 
            key={act.key} 
            sx={{ mb: 2 }}
          >
            <Autocomplete
              freeSolo
              options={activitySuggestions[act.key] || []}
              value={inputs[act.key]}
              onChange={(event, newValue) => {
                setInputs(prev => ({ ...prev, [act.key]: newValue || '' }));
              }}
              onInputChange={(event, newInputValue) => {
                if (event) {
                  setInputs(prev => ({ ...prev, [act.key]: newInputValue }));
                  handleSearch(act.key, newInputValue);
                }
              }}
              filterOptions={(options, { inputValue }) => {
                const inputLower = inputValue.toLowerCase();
                return options.filter(option => 
                  option.toLowerCase().includes(inputLower)
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={act.label.toLowerCase()}
                  placeholder={act.placeholder.toLowerCase()}
                  error={!!errors[act.key]}
                  helperText={errors[act.key]}
                  variant="outlined"
                  fullWidth
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': {
                        borderColor: '#00826e',
                      },
                      '&:hover fieldset': {
                        borderColor: '#00826e',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#00826e',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: '#00826e',
                      textTransform: 'none',
                      '&.Mui-focused': {
                        color: '#00826e',
                      },
                    },
                    '& input': {
                      textTransform: 'none',
                      fontSize: { xs: '0.95rem', sm: '1rem' },
                    },
                  }}
                  InputProps={{
                    ...params.InputProps,
                    style: { textTransform: 'none' }
                  }}
                />
              )}
              sx={{
                '& .MuiAutocomplete-listbox': {
                  '& .MuiAutocomplete-option': {
                    textTransform: 'none',
                  },
                },
              }}
              PaperComponent={({ children, ...props }) => (
                <Paper 
                  {...props} 
                  sx={{ 
                    maxHeight: 200,
                    '& .MuiAutocomplete-option': {
                      textTransform: 'none',
                      color: '#00826e',
                      '&:hover, &.Mui-focused': {
                        bgcolor: 'rgba(0,130,110,0.08)'
                      }
                    }
                  }}
                >
                  {children}
                </Paper>
              )}
            />
          </Box>
        ))}
      </Box>

      {/* Error display */}
      {errors.general && (
        <Box sx={{ mb: 2 }}>
          <Alert severity="error" sx={{ 
            '& .MuiAlert-message': { 
              textTransform: 'none',
              color: '#d32f2f'
            }
          }}>
            {errors.general}
          </Alert>
        </Box>
      )}

      {/* Submit and Cancel buttons */}
      <Box sx={{ 
        display: 'flex', 
        gap: { xs: 1, sm: 2 }, 
        mt: 'auto',
        pt: 2,
        flexDirection: { xs: 'column', sm: 'row' }
      }}>
        <Button
          variant="contained"
          fullWidth
          disabled={isSubmitting}
          sx={{ 
            bgcolor: '#00826e',
            '&:hover': {
              bgcolor: '#006f5c'
            },
            py: { xs: 1.2, sm: 1.5 },
            textTransform: 'none',
            fontSize: { xs: '0.9rem', sm: '1rem' }
          }}
          onClick={handleSubmit}
        >
          {isSubmitting ? 'Bezig met opslaan...' : 'Opslaan'}
        </Button>
        <Button
          variant="outlined"
          fullWidth
          onClick={onClose}
          sx={{ 
            color: '#00826e',
            borderColor: '#00826e',
            '&:hover': {
              borderColor: '#006f5c',
              bgcolor: 'rgba(0,130,110,0.08)'
            },
            py: { xs: 1.2, sm: 1.5 },
            textTransform: 'none',
            fontSize: { xs: '0.9rem', sm: '1rem' }
          }}
        >
          Annuleren
        </Button>
      </Box>

      {/* Date Picker Dialog (hidden, logic moved to popup) */}
      <Dialog 
        open={false}
        onClose={() => setShowCalendar(false)}
      >
        <DialogTitle>Kies een datum</DialogTitle>
        <DialogContent>
          <DatePicker
            selected={date}
            onChange={handleDateSelect}
            inline
            filterDate={isAllowedDate}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCalendar(false)}>Sluiten</Button>
        </DialogActions>
      </Dialog>

      {/* PIN Setup Dialog */}
      <SetPin 
        open={showPinDialog} 
        onClose={() => setShowPinDialog(false)} 
        onSubmit={(pin) => {
          // Update user with new PIN and submit data
          if (submissionData) {
            onSubmit({ ...submissionData, userPin: pin });
          }
        }}
      />
    </Paper>
  );
}
