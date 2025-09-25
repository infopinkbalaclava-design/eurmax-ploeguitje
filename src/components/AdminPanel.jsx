import React, { useState, useEffect } from 'react';
import { database as db } from '../firebase';
import { ref, onValue, set } from 'firebase/database';
import { addUser, updateUser, deleteUser } from '../users';
import { deleteSubmission } from '../storage';
import {
  Container, Text, Button, Paper, TextInput, Modal, 
  ActionIcon, Tooltip, Avatar, Checkbox, Menu, 
  Table, Collapse, Group, Stack, Badge
} from '@mantine/core';
import { 
  IconLogout, IconSettings, IconUsers, IconEdit, IconTrash,
  IconCheck, IconX, IconPlus, IconShare, IconTrashX,
  IconDots, IconLock, IconLockOpen
} from '@tabler/icons-react';
import { useMediaQuery } from '@mantine/hooks';

export default function AdminPanel({ user, onLogout }) {
  const isMobile = useMediaQuery('(max-width: 768px)');

  const [users, setUsers] = useState([]);
  const [submissions, setSubmissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Set up real-time listeners for users and submissions
  useEffect(() => {
    const usersRef = ref(db, 'users');
    const submissionsRef = ref(db, 'submissions');

    const unsubscribeUsers = onValue(usersRef, (snapshot) => {
      const usersData = snapshot.val();
      setUsers(usersData ? Object.values(usersData) : []);
    });

    const unsubscribeSubmissions = onValue(submissionsRef, (snapshot) => {
      const submissionsData = snapshot.val();
      setSubmissions(submissionsData || {});
    });

    return () => {
      unsubscribeUsers();
      unsubscribeSubmissions();
    };
  }, []);

  // States for user and submission management
  const [editSubmission, setEditSubmission] = useState(null);
  const [editSubmissionOpen, setEditSubmissionOpen] = useState(false);
  const [newUserOpen, setNewUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [isNewUserAdmin, setIsNewUserAdmin] = useState(false);
  const [showInviteLink, setShowInviteLink] = useState(false);
  const [showUserActionsMenu, setShowUserActionsMenu] = useState(null);
  const [showUsers, setShowUsers] = useState(true);

  // Remove admin rights from a user
  const handleRemoveAdmin = async (username) => {
    await updateUser(username, { isAdmin: false });
  };

  // Reset form when dialog closes
  useEffect(() => {
    if (!newUserOpen) {
      setNewUserName('');
      setNewUserPassword('');
      setIsNewUserAdmin(false);
    }
  }, [newUserOpen]);

  const handleDeleteAll = async () => {
    if (window.confirm('Weet je zeker dat je ALLE inzendingen wilt verwijderen? Dit kan niet ongedaan worden gemaakt.')) {
      const submissionsRef = ref(db, 'submissions');
      await set(submissionsRef, null);
    }
  };

  // Handle user management actions
  const handleResetPassword = async (username) => {
    const newPassword = prompt(`Voer een nieuw wachtwoord in voor ${username}:`);
    if (newPassword) {
      await updateUser(username, { password: newPassword });
      alert('Wachtwoord succesvol gereset.');
    }
  };

  const handleToggleBlock = async (username) => {
    const userToToggle = users.find(u => u.name === username);
    if (userToToggle) {
      await updateUser(username, { isBlocked: !userToToggle.isBlocked });
    }
  };

  const handleDeleteUser = async (username) => {
    if (window.confirm(`Weet je zeker dat je de gebruiker ${username} wilt verwijderen?`)) {
      await deleteUser(username);
      await deleteSubmission(username);
    }
  };

  // Format date for display
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d)) return dateStr;
    return d.toLocaleDateString('nl-NL', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  // Team shift management was removed in favor of invite links and add-user tools.

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedUser(null);
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: isMobile ? 1 : 3 }}>
      {/* Header with Title and Actions */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant={isMobile ? 'h5' : 'h4'} sx={{ color: '#00826e' }}>
            Admin Panel - Team {user.team}
          </Typography>
          <IconButton onClick={onLogout} sx={{ color: '#d32f2f' }}>
            <LogoutIcon />
          </IconButton>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setNewUserOpen(true)}
            size={isMobile ? 'small' : 'medium'}
            sx={{ bgcolor: '#00826e', '&:hover': { bgcolor: '#006f5c' } }}
          >
            Nieuwe gebruiker
          </Button>
          <Button
            variant="contained"
            startIcon={<ShareIcon />}
            onClick={() => setShowInviteLink(true)}
            size={isMobile ? 'small' : 'medium'}
            sx={{ bgcolor: '#00826e', '&:hover': { bgcolor: '#006f5c' } }}
          >
            Team uitnodigingslink
          </Button>
          <Button
            variant="contained"
            color="error"
            startIcon={<DeleteSweepIcon />}
            onClick={handleDeleteAll}
            size={isMobile ? 'small' : 'medium'}
          >
            Verwijder alle data
          </Button>
          {/* Team Shift controls removed */}
        </Box>
      </Box>

      {/* Users Overview */}
      <Paper sx={{ p: isMobile ? 2 : 4, mb: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 2, 
              cursor: 'pointer' 
            }} 
            onClick={() => setShowUsers(!showUsers)}
          >
            <Typography 
              variant="h5" 
              gutterBottom={false}
              sx={{ 
                color: '#00826e', 
                display: 'flex', 
                alignItems: 'center', 
                gap: 2,
                m: 0,
                fontWeight: 600,
                flex: 1
              }}
            >
              <GroupsIcon sx={{ fontSize: 32 }} /> Gebruikers Overzicht
            </Typography>
          </Box>

          <Collapse in={showUsers}>
            <TableContainer>
              <Table size={isMobile ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow>
                    <TableCell>Gebruiker</TableCell>
                    {!isMobile && <TableCell>Status</TableCell>}
                    {!isMobile && <TableCell>Laatst Ingediend</TableCell>}
                    <TableCell>Acties</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.filter(u => u.team === user.team).map(u => {
                    const hasSubmitted = submissions && submissions[u.name];
                    const submissionDate = submissions?.[u.name]?.date;
                    
                    return (
                      <TableRow key={u.name} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar sx={{ 
                              bgcolor: hasSubmitted ? '#00826e' : '#bbb',
                              color: '#fff',
                              width: isMobile ? 32 : 40,
                              height: isMobile ? 32 : 40
                            }}>
                              {u.name[0]}
                            </Avatar>
                            <Box>
                              <Typography sx={{ 
                                color: '#00826e', 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 1,
                                fontSize: isMobile ? '0.875rem' : '1rem'
                              }}>
                                {u.name}
                                {u.isAdmin && (
                                  <Tooltip title="Administrator">
                                    <AdminPanelSettingsIcon 
                                      sx={{ fontSize: isMobile ? 16 : 20, color: '#ffd700' }} 
                                    />
                                  </Tooltip>
                                )}
                                {u.isBlocked && (
                                  <Tooltip title="Geblokkeerd">
                                    <BlockIcon sx={{ fontSize: isMobile ? 16 : 20, color: '#d32f2f' }} />
                                  </Tooltip>
                                )}
                              </Typography>
                              {hasSubmitted && !isMobile && (
                                <Box sx={{ mt: 1, pl: 2, borderLeft: '3px solid #00826e' }}>
                                  <Typography variant="body2" sx={{ mb: 0.5 }}>
                                    <strong>Eten:</strong> {submissions[u.name].eat}
                                  </Typography>
                                  <Typography variant="body2" sx={{ mb: 0.5 }}>
                                    <strong>Drinken:</strong> {submissions[u.name].drink}
                                  </Typography>
                                  <Typography variant="body2">
                                    <strong>Fun:</strong> {submissions[u.name].fun}
                                  </Typography>
                                  {submissions[u.name].activities?.length > 0 && (
                                    <Box sx={{ mt: 0.5 }}>
                                      <Typography variant="body2" component="div">
                                        <strong>Activiteiten:</strong>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                                          {submissions[u.name].activities.map(activity => (
                                            <Tooltip
                                              key={activity.name}
                                              title={activity.likes ? 'Geliked' : 'Niet geliked'}
                                              placement="top"
                                            >
                                              <Box sx={{
                                                bgcolor: activity.likes ? 'rgba(0,130,110,0.1)' : 'rgba(0,0,0,0.05)',
                                                color: activity.likes ? '#00826e' : 'text.secondary',
                                                px: 1,
                                                py: 0.25,
                                                borderRadius: 1,
                                                fontSize: '0.75rem'
                                              }}>
                                                {activity.name}
                                              </Box>
                                            </Tooltip>
                                          ))}
                                        </Box>
                                      </Typography>
                                    </Box>
                                  )}
                                </Box>
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        {!isMobile && <TableCell>
                          {hasSubmitted ? (
                            <Tooltip title="Voorkeur ingediend">
                              <CheckCircleIcon sx={{ color: '#00826e' }} />
                            </Tooltip>
                          ) : (
                            <Tooltip title="Nog niet ingediend">
                              <CancelIcon sx={{ color: '#d32f2f' }} />
                            </Tooltip>
                          )}
                        </TableCell>}
                        {!isMobile && <TableCell>
                          {submissionDate ? formatDate(submissionDate) : '-'}
                        </TableCell>}
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: isMobile ? 0 : 1 }}>
                            {hasSubmitted && (
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => {
                                  setEditSubmission({
                                    ...submissions[u.name],
                                    username: u.name
                                  });
                                  setEditSubmissionOpen(true);
                                }}
                              >
                                <EditIcon />
                              </IconButton>
                            )}
                            <IconButton
                              size="small"
                              onClick={(event) => setShowUserActionsMenu({ anchorEl: event.currentTarget, user: u.name })}
                            >
                              <MoreVertIcon />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Collapse>
        </Box>

        {/* User Actions Menu */}
        <Menu
          anchorEl={showUserActionsMenu?.anchorEl}
          open={Boolean(showUserActionsMenu)}
          onClose={() => setShowUserActionsMenu(null)}
        >
          {showUserActionsMenu?.user && (
            <>
              <MenuItem onClick={() => {
                handleDeleteUser(showUserActionsMenu.user);
                setShowUserActionsMenu(null);
              }}>
                <ListItemIcon>
                  <DeleteIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Verwijder Gebruiker</ListItemText>
              </MenuItem>
              {users.find(u => u.name === showUserActionsMenu.user)?.isAdmin && (
                <MenuItem onClick={() => {
                  handleRemoveAdmin(showUserActionsMenu.user);
                  setShowUserActionsMenu(null);
                }}>
                  <ListItemIcon>
                    <AdminPanelSettingsIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText>Verwijder Admin Rechten</ListItemText>
                </MenuItem>
              )}
              <MenuItem onClick={() => {
                handleResetPassword(showUserActionsMenu.user);
                setShowUserActionsMenu(null);
              }}>
                <ListItemIcon>
                  <LockResetIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Reset Wachtwoord</ListItemText>
              </MenuItem>
              {users.find(u => u.name === showUserActionsMenu.user)?.isAdmin ? null : (
                <MenuItem onClick={() => {
                  handleToggleBlock(showUserActionsMenu.user);
                  setShowUserActionsMenu(null);
                }}>
                  <ListItemIcon>
                    {users.find(u => u.name === showUserActionsMenu.user)?.isBlocked ? 
                      <LockOpenIcon fontSize="small" /> : 
                      <BlockIcon fontSize="small" />
                    }
                  </ListItemIcon>
                  <ListItemText>
                    {users.find(u => u.name === showUserActionsMenu.user)?.isBlocked ? 
                      'Deblokkeer Gebruiker' : 
                      'Blokkeer Gebruiker'
                    }
                  </ListItemText>
                </MenuItem>
              )}
            </>
          )}
        </Menu>
      </Paper>

      {/* Edit Submission Dialog */}
      <Dialog 
        open={editSubmissionOpen} 
        onClose={() => setEditSubmissionOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Inzending bewerken</DialogTitle>
        <DialogContent>
          {editSubmission && (
            <Box sx={{ pt: 2 }}>
              <TextField
                fullWidth
                label="Eten"
                value={editSubmission.eat}
                onChange={e => setEditSubmission(prev => ({ ...prev, eat: e.target.value }))}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Drinken"
                value={editSubmission.drink}
                onChange={e => setEditSubmission(prev => ({ ...prev, drink: e.target.value }))}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Fun"
                value={editSubmission.fun}
                onChange={e => setEditSubmission(prev => ({ ...prev, fun: e.target.value }))}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditSubmissionOpen(false)}>Annuleren</Button>
          <Button
            onClick={async () => {
              if (editSubmission) {
                const submissionRef = ref(db, `submissions/${editSubmission.username}`);
                const submissionData = {
                  date: editSubmission.date,
                  eat: editSubmission.eat,
                  drink: editSubmission.drink,
                  fun: editSubmission.fun,
                  activities: editSubmission.activities || [],
                  likes: editSubmission.likes || 0,
                  dislikes: editSubmission.dislikes || 0
                };
                await set(submissionRef, submissionData);
                setEditSubmissionOpen(false);
              }
            }}
            variant="contained"
          >
            Opslaan
          </Button>
        </DialogActions>
      </Dialog>

      {/* New User Dialog */}
      <Dialog open={newUserOpen} onClose={() => setNewUserOpen(false)}>
        <DialogTitle>Nieuwe gebruiker toevoegen</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Gebruikersnaam"
            type="text"
            fullWidth
            value={newUserName}
            onChange={e => setNewUserName(e.target.value)}
          />
          <Box sx={{ mt: 2, mb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Checkbox 
                checked={isNewUserAdmin}
                onChange={(e) => setIsNewUserAdmin(e.target.checked)}
              />
              <Typography>Admin rechten toekennen</Typography>
            </Box>
          </Box>
          {isNewUserAdmin && (
            <TextField
              margin="dense"
              label="Admin Wachtwoord"
              type="password"
              fullWidth
              value={newUserPassword}
              onChange={e => setNewUserPassword(e.target.value)}
              required
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewUserOpen(false)}>Annuleren</Button>
          <Button
            onClick={async () => {
              if (newUserName && (!isNewUserAdmin || (isNewUserAdmin && newUserPassword))) {
                const newUser = { 
                  name: newUserName, 
                  team: user.team, 
                  password: isNewUserAdmin ? newUserPassword : '',
                  isAdmin: isNewUserAdmin 
                };
                try {
                  await addUser(newUser);
                  setNewUserOpen(false);
                } catch (error) {
                  console.error("Failed to add user:", error);
                  // Alert is already shown in addUser function
                }
              }
            }}
            variant="contained"
            color="primary"
          >
            Toevoegen
          </Button>
        </DialogActions>
      </Dialog>

      {/* Team Invite Link Dialog */}
      <Dialog open={showInviteLink} onClose={() => setShowInviteLink(false)}>
        <DialogTitle>Team {user.team} Uitnodigingslink</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            margin="normal"
            value={`${window.location.origin}/?team=${encodeURIComponent(user.team)}`}
            InputProps={{
              readOnly: true,
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowInviteLink(false)}>Sluiten</Button>
        </DialogActions>
      </Dialog>

      {/* Edit User Modal */}
      <Modal opened={modalOpen} onClose={handleModalClose} title="Edit User">
        <TextInput label="Name" value={selectedUser?.name || ''} onChange={(e) => setSelectedUser({...selectedUser, name: e.target.value})} />
        <TextInput label="Email" value={selectedUser?.email || ''} onChange={(e) => setSelectedUser({...selectedUser, email: e.target.value})} />
        <Button onClick={() => updateUser(selectedUser)}>Save</Button>
      </Modal>
    </Box>
  );
}
