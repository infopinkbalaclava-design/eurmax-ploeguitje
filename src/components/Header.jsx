import React, { useState } from 'react';
import { Menu, MenuItem } from '@mui/material';
import { AccountCircle, Forum, Logout } from '@mui/icons-material';
import Logo from './Logo';
import Container from './layout/Container';

export default function Header({ user, onLogout, onNavigate, onToggleChat }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleNavigate = (path) => {
    onNavigate(path);
    handleClose();
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-gray-200">
      <Container size="xl" className="flex items-center justify-between py-4">
        <div
          className="cursor-pointer w-12 h-12 md:w-16 md:h-16"
          onClick={() => onNavigate('home')}
        >
          <Logo className="w-full h-full" />
        </div>

        {user && (
          <div className="flex items-center gap-4">
            <button
              className="relative p-3 text-primary hover:bg-gray-100 rounded-full"
              onClick={onToggleChat}
              aria-label="Toggle Chat"
            >
              <Forum className="w-6 h-6" />
            </button>

            <button
              className="flex items-center gap-2 px-4 py-2 text-base text-primary hover:bg-gray-100 rounded"
              onClick={handleMenu}
              aria-haspopup="true"
              aria-expanded={open}
            >
              <AccountCircle className="w-6 h-6" />
              <span className="hidden sm:block">{user.name}</span>
            </button>

            <Menu
              anchorEl={anchorEl}
              open={open}
              onClose={handleClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              <MenuItem onClick={() => handleNavigate('profile')} className="py-2">
                Profiel
              </MenuItem>
              <MenuItem onClick={() => handleNavigate('team')} className="py-2">
                Team Overzicht
              </MenuItem>
            </Menu>

            <button
              className="p-3 text-red-600 hover:bg-gray-100 rounded-full"
              onClick={onLogout}
              aria-label="Logout"
            >
              <Logout className="w-6 h-6" />
            </button>
          </div>
        )}
      </Container>
    </header>
  );
}
