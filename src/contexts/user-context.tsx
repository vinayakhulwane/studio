'use client';

import { createContext, useState, useMemo, useEffect } from 'react';
import type { User, NumericalProblem, Lesson } from '@/lib/types';
import { users as initialUsers, lessons as initialLessons } from '@/lib/data';
import { numericalProblems as initialNumericals } from '@/lib/numericals-data';

export type UserContextType = {
  user: User | null;
  setUser: (user: User | null) => void;
  availableUsers: User[];
  addUser: (user: Omit<User, 'id' | 'createdAt' | 'active'>) => void;
  updateUser: (userId: string, updatedUser: Partial<Omit<User, 'id'>>) => void;
  deleteUser: (userId: string) => void;
  
  numericals: NumericalProblem[];
  addNumerical: (problem: NumericalProblem) => void;
  updateNumerical: (problemId: string, updatedProblem: NumericalProblem) => void;
  deleteNumericalState: (problemId: string) => void;

  lessons: Lesson[];
  addLesson: (lesson: Lesson) => void;
  updateLesson: (lessonId: string, updatedLesson: Lesson) => void;
  deleteLesson: (lessonId: string) => void;
};

export const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const [users, setUsers] = useState<User[]>(() => {
    if (typeof window === 'undefined') return initialUsers;
    try {
        const storedUsers = localStorage.getItem('availableUsers');
        return storedUsers ? JSON.parse(storedUsers) : initialUsers;
    } catch (error) { return initialUsers; }
  });

  const [numericals, setNumericals] = useState<NumericalProblem[]>(() => {
    if (typeof window === 'undefined') return initialNumericals;
    try {
        const storedNumericals = localStorage.getItem('numericalProblems');
        return storedNumericals ? JSON.parse(storedNumericals) : initialNumericals;
    } catch (error) { return initialNumericals; }
  });

  const [lessons, setLessons] = useState<Lesson[]>(() => {
    if (typeof window === 'undefined') return initialLessons;
    try {
        const storedLessons = localStorage.getItem('lessons');
        return storedLessons ? JSON.parse(storedLessons) : initialLessons;
    } catch (error) { return initialLessons; }
  });

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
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

  useEffect(() => {
    try {
      localStorage.setItem('availableUsers', JSON.stringify(users));
    } catch (error) { console.error('Could not persist users to localStorage', error); }
  }, [users]);
  
  useEffect(() => {
    try {
      localStorage.setItem('numericalProblems', JSON.stringify(numericals));
    } catch (error) { console.error('Could not persist numericals to localStorage', error); }
  }, [numericals]);
  
  useEffect(() => {
    try {
      localStorage.setItem('lessons', JSON.stringify(lessons));
    } catch (error) { console.error('Could not persist lessons to localStorage', error); }
  }, [lessons]);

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
    const newUser: User = { id: `user-${Date.now()}`, createdAt: new Date().toISOString(), active: true, ...user };
    if ((newUser.role === 'admin' || newUser.role === 'superadmin')) {
      newUser.permissions = ['lesson_editor'];
    }
    setUsers((prev) => [...prev, newUser]);
  };

  const updateUser = (userId: string, updatedUserData: Partial<Omit<User, 'id'>>) => {
    setUsers((prev) => prev.map((user) => {
        if (user.id === userId) {
          const updatedUser = { ...user, ...updatedUserData };
          if ((updatedUser.role === 'admin' || updatedUser.role === 'superadmin') && !updatedUser.permissions) {
            updatedUser.permissions = ['lesson_editor'];
          }
          if (currentUser?.id === userId) setUserAndPersist(updatedUser);
          return updatedUser;
        }
        return user;
      })
    );
  };
  
  const deleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((user) => user.id !== userId));
     if (currentUser?.id === userId) setUserAndPersist(null);
  };

  const addNumerical = (problem: NumericalProblem) => setNumericals(prev => [problem, ...prev]);
  const updateNumerical = (problemId: string, updatedProblem: NumericalProblem) => setNumericals(prev => prev.map(p => p.id === problemId ? updatedProblem : p));
  const deleteNumericalState = (problemId: string) => setNumericals(prev => prev.filter(p => p.id !== problemId));

  const addLesson = (lesson: Lesson) => setLessons(prev => [lesson, ...prev]);
  const updateLesson = (lessonId: string, updatedLesson: Lesson) => setLessons(prev => prev.map(l => l.id === lessonId ? updatedLesson : l));
  const deleteLesson = (lessonId: string) => setLessons(prev => prev.filter(l => l.id !== lessonId));

  const contextValue = useMemo(() => ({
    user: currentUser,
    setUser: setUserAndPersist,
    availableUsers: users,
    addUser,
    updateUser,
    deleteUser,
    numericals,
    addNumerical,
    updateNumerical,
    deleteNumericalState,
    lessons,
    addLesson,
    updateLesson,
    deleteLesson,
  }), [currentUser, users, numericals, lessons]);

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
}
