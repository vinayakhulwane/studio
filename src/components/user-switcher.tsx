'use client';

import { useUser } from '@/contexts/user-context';
import {
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Check } from 'lucide-react';

export default function UserSwitcher() {
  const { user: currentUser, setUser, availableUsers } = useUser();

  return (
    <>
      {availableUsers.map((user) => (
        <DropdownMenuItem key={user.id} onSelect={() => setUser(user)}>
          {currentUser.id === user.id && <Check className="mr-2 h-4 w-4" />}
          <span>{user.name} ({user.role})</span>
        </DropdownMenuItem>
      ))}
    </>
  );
}
