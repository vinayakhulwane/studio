'use client';

import { createContext, useContext, useState, useMemo, useEffect } from 'react';
import type { User } from '@/lib/types';
import { users as initialUsers } from '@/lib/data';

type UserContextType = {
  user: User | null;
  setUser: (user: User | null) => void;
  availableUsers: User[];
  addUser: (user: Omit<User, 'id' | 'createdAt' | 'active'>) => void;
  updateUser: (userId: string, updatedUser: Partial<Omit<User, 'id'>>) => void;
  deleteUser: (userId: string) => void;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(initialUsers);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        // Add permissions if they don't exist for admin users
        if ((parsedUser.role === 'admin' || parsedUser.role === 'superadmin') && !parsedUser.permissions) {
          parsedUser.permissions = ['lesson_editor'];
        }
        setCurrentUser(parsedUser);
      }
    } catch (error) {
      console.error('Could not parse user from localStorage', error);
      localStorage.removeItem('currentUser');
    }
  }, []);

  const setUserAndPersist = (user: User | null) => {
    if (user && (user.role === 'admin' || user.role === 'superadmin') && !user.permissions) {
        user.permissions = ['lesson_editor'];
    }
    setCurrentUser(user);

    if (user) {
      localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('currentUser');
    }
  };

  const addUser = (user: Omit<User, 'id' | 'createdAt' | 'active'>) => {
    const newUser: User = {
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString(),
      active: true,
      ...user,
    };
    if ((newUser.role === 'admin' || newUser.role === 'superadmin')) {
      newUser.permissions = ['lesson_editor'];
    }
    setUsers((prevUsers) => [...prevUsers, newUser]);
  };

  const updateUser = (userId: string, updatedUserData: Partial<Omit<User, 'id'>>) => {
    let updatedUserForCurrentUser: User | null = null;
    
    setUsers((prevUsers) =>
      prevUsers.map((user) => {
        if (user.id === userId) {
          const updatedUser = { ...user, ...updatedUserData };
          if ((updatedUser.role === 'admin' || updatedUser.role === 'superadmin') && !updatedUser.permissions) {
            updatedUser.permissions = ['lesson_editor'];
          }
          if (currentUser?.id === userId) {
            updatedUserForCurrentUser = updatedUser;
          }
          return updatedUser;
        }
        return user;
      })
    );
    
    if (updatedUserForCurrentUser) {
        setUserAndPersist(updatedUserForCurrentUser);
    }
  };
  
  const deleteUser = (userId: string) => {
    setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
     if (currentUser?.id === userId) {
      setUserAndPersist(null);
    }
  };

  const contextValue = useMemo(() => ({
    user: currentUser,
    setUser: setUserAndPersist,
    availableUsers: users,
    addUser,
    updateUser,
    deleteUser,
  }), [currentUser, users]);

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
