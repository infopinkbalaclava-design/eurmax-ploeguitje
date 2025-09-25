import React, { useState } from 'react';
import { Box, Typography, TextField, Button, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';

export default function SetPin({ open, onClose, onSubmit }) {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      setError('PIN moet precies 4 cijfers zijn.');
      return;
    }
    if (pin !== confirmPin) {
      setError('PINs komen niet overeen.');
      return;
    }
    onSubmit(pin);
    onClose();
  };

  const handleClose = () => {
    setPin('');
    setConfirmPin('');
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>Stel uw 4-cijferige pincode in</DialogTitle>
      <DialogContent>
        <Typography sx={{ mb: 2 }}>
          Deze pincode wordt gebruikt om in te loggen op uw account. Bewaar deze code goed.
        </Typography>
        <TextField
          autoFocus
          margin="dense"
          label="4-cijferige PIN"
          type="password"
          fullWidth
          variant="outlined"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          inputProps={{ maxLength: 4, pattern: "[0-9]*" }}
        />
        <TextField
          margin="dense"
          label="Bevestig PIN"
          type="password"
          fullWidth
          variant="outlined"
          value={confirmPin}
          onChange={(e) => setConfirmPin(e.target.value)}
          inputProps={{ maxLength: 4, pattern: "[0-9]*" }}
        />
        {error && <Typography color="error" sx={{ mt: 1 }}>{error}</Typography>}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Annuleren</Button>
        <Button onClick={handleSubmit} variant="contained">Opslaan</Button>
      </DialogActions>
    </Dialog>
  );
}
