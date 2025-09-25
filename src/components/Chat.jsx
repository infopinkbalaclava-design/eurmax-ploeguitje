import React, { useState, useEffect } from 'react';
import { db as database } from '../firebase';
import { ref, onValue, push, set, serverTimestamp } from 'firebase/database';
import { Box, TextField, IconButton, Typography, Paper, Avatar, Tooltip } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import EmojiPicker from 'emoji-picker-react';

export default function Chat({ team, user }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const chatEndRef = React.useRef(null);

  useEffect(() => {
    if (!team) return;
    const chatRef = ref(database, `chats/${team}`);
    const unsubscribe = onValue(chatRef, (snapshot) => {
      const data = snapshot.val();
      const loadedMessages = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
      loadedMessages.sort((a, b) => a.timestamp - b.timestamp);
      setMessages(loadedMessages);
    });

    return () => unsubscribe();
  }, [team]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;

    const chatRef = ref(database, `chats/${team}`);
    const messageData = {
      text: newMessage,
      timestamp: serverTimestamp(),
      user: user.name,
      avatar: user.name[0]
    };

    const newMessageRef = push(chatRef);
    await set(newMessageRef, messageData);
    setNewMessage('');
    setShowEmojiPicker(false);
  };

  const onEmojiClick = (emojiObject) => {
    setNewMessage(prevInput => prevInput + emojiObject.emoji);
  };

  return (
    <Paper elevation={3} sx={{ p: { xs: 1, sm: 2 }, mt: 2, bgcolor: '#f9f9f9' }}>
      <Typography variant="h6" sx={{ mb: 2, color: '#00826e', fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>Team Chat</Typography>
      <Box sx={{ height: { xs: '50vh', sm: '400px' }, overflowY: 'auto', mb: 2, p: 1, bgcolor: '#fff', borderRadius: 1 }}>
        {messages.map((msg) => (
          <Box
            key={msg.id}
            sx={{
              display: 'flex',
              justifyContent: msg.user === user.name ? 'flex-end' : 'flex-start',
              mb: 1,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, maxWidth: '80%' }}>
              {msg.user !== user.name && (
                <Tooltip title={msg.user}>
                  <Avatar sx={{ bgcolor: '#00826e', width: { xs: 28, sm: 32 }, height: { xs: 28, sm: 32 } }}>{msg.avatar}</Avatar>
                </Tooltip>
              )}
              <Paper
                elevation={1}
                sx={{
                  p: 1,
                  bgcolor: msg.user === user.name ? '#00826e' : '#e0e0e0',
                  color: msg.user === user.name ? '#fff' : '#000',
                  borderRadius: msg.user === user.name ? '10px 10px 0 10px' : '10px 10px 10px 0',
                  maxWidth: '100%',
                  wordWrap: 'break-word'
                }}
              >
                <Typography variant="body2" sx={{ fontSize: { xs: '0.85rem', sm: '0.875rem' } }}>{msg.text}</Typography>
                <Typography variant="caption" sx={{ display: 'block', textAlign: 'right', fontSize: '0.6rem', opacity: 0.7, mt: 0.5 }}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Typography>
              </Paper>
            </Box>
          </Box>
        ))}
        <div ref={chatEndRef} />
      </Box>
      <form onSubmit={handleSendMessage}>
        <Box sx={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
          <TextField
            fullWidth
            variant="outlined"
            size="small"
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            sx={{ bgcolor: '#fff', '& .MuiInputBase-input': { fontSize: { xs: '0.9rem', sm: '1rem' } } }}
          />
          <IconButton onClick={() => setShowEmojiPicker(!showEmojiPicker)} sx={{ minWidth: { xs: 40, sm: 48 }, minHeight: { xs: 40, sm: 48 } }}>
            <EmojiEmotionsIcon />
          </IconButton>
          <IconButton type="submit" color="primary" sx={{ minWidth: { xs: 40, sm: 48 }, minHeight: { xs: 40, sm: 48 } }}>
            <SendIcon />
          </IconButton>
          {showEmojiPicker && (
            <Box sx={{ position: 'absolute', bottom: '100%', right: 0, zIndex: 1000, maxWidth: { xs: '280px', sm: '320px' } }}>
              <EmojiPicker onEmojiClick={onEmojiClick} />
            </Box>
          )}
        </Box>
      </form>
    </Paper>
  );
}
