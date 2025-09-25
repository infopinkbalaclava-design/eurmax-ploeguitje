import React from 'react';
import { Button, Stack } from '@mantine/core';

export default function UserList({ users, selectedUser, onSelect }) {
  return (
    <Stack gap="xs">
      {users.map(user => (
        <Button
          key={user.name}
          variant={selectedUser === user.name ? "filled" : "outline"}
          onClick={() => onSelect(user)}
          style={{
            backgroundColor: selectedUser === user.name ? '#00826e' : 'transparent',
            borderColor: '#00826e',
            color: selectedUser === user.name ? '#fff' : '#00826e'
          }}
        >
          {user.name}
        </Button>
      ))}
    </Stack>
  );
}
