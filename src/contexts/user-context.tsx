
'use client';

import { createContext, useState, useMemo, useEffect } from 'react';
import type { User, NumericalProblem, Lesson, Class, Subject, Unit, ProblemCategory, Enrollment } from '@/lib/types';
import { users as initialUsers, lessons as initialLessons, initialClasses, initialSubjects, initialUnits, initialProblemCategories, initialEnrollments } from '@/lib/data';
import { numericalProblems as initialNumericals } from '@/lib/numericals-data';

export type UserContextType = {
  user: User | null;
  setUser: (user: User | null) => void;
  availableUsers: User[];
  addUser: (user: Omit<User, 'id' | 'createdAt' | 'active'>) => boolean;
  updateUser: (userId: string, updatedUser: Partial<Omit<User, 'id'>>) => boolean;
  deleteUser: (userId: string) => void;
  
  numericals: NumericalProblem[];
  addNumerical: (problem: NumericalProblem) => void;
  updateNumerical: (problemId: string, updatedProblem: NumericalProblem) => void;
  deleteNumericalState: (problemId: string) => void;

  lessons: Lesson[];
  addLesson: (lesson: Lesson) => void;
  updateLesson: (lessonId: string, updatedLesson: Lesson) => void;
  deleteLesson: (lessonId: string) => void;

  classes: Class[];
  addClass: (newClass: Omit<Class, 'id'>) => void;
  updateClass: (classId: string, updatedClass: Partial<Omit<Class, 'id'>>) => void;
  deleteClass: (classId: string) => void;

  subjects: Subject[];
  addSubject: (newSubject: Omit<Subject, 'id'>) => void;
  updateSubject: (subjectId: string, updatedSubject: Partial<Omit<Subject, 'id'>>) => void;
  deleteSubject: (subjectId: string) => void;

  units: Unit[];
  addUnit: (newUnit: Omit<Unit, 'id'>) => void;
  updateUnit: (unitId: string, updatedUnit: Partial<Omit<Unit, 'id'>>) => void;
  deleteUnit: (unitId: string) => void;

  problemCategories: ProblemCategory[];
  addProblemCategory: (newCategory: Omit<ProblemCategory, 'id'>) => void;
  updateProblemCategory: (categoryId: string, updatedCategory: Partial<Omit<ProblemCategory, 'id'>>) => void;
  deleteProblemCategory: (categoryId: string) => void;

  enrollments: Enrollment[];
  addEnrollment: (enrollment: Omit<Enrollment, 'id'>) => void;
  deleteEnrollment: (enrollmentId: string) => void;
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

  const [classes, setClasses] = useState<Class[]>(() => {
    if (typeof window === 'undefined') return initialClasses;
    try {
        const stored = localStorage.getItem('classes');
        return stored ? JSON.parse(stored) : initialClasses;
    } catch (error) { return initialClasses; }
  });

  const [subjects, setSubjects] = useState<Subject[]>(() => {
    if (typeof window === 'undefined') return initialSubjects;
    try {
        const stored = localStorage.getItem('subjects');
        return stored ? JSON.parse(stored) : initialSubjects;
    } catch (error) { return initialSubjects; }
  });

  const [units, setUnits] = useState<Unit[]>(() => {
    if (typeof window === 'undefined') return initialUnits;
    try {
        const stored = localStorage.getItem('units');
        return stored ? JSON.parse(stored) : initialUnits;
    } catch (error) { return initialUnits; }
  });
  
  const [problemCategories, setProblemCategories] = useState<ProblemCategory[]>(() => {
    if (typeof window === 'undefined') return initialProblemCategories;
    try {
        const stored = localStorage.getItem('problemCategories');
        return stored ? JSON.parse(stored) : initialProblemCategories;
    } catch (error) { return initialProblemCategories; }
  });

  const [enrollments, setEnrollments] = useState<Enrollment[]>(() => {
    if (typeof window === 'undefined') return initialEnrollments;
    try {
        const stored = localStorage.getItem('enrollments');
        return stored ? JSON.parse(stored) : initialEnrollments;
    } catch (error) { return initialEnrollments; }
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

  useEffect(() => {
    try {
      localStorage.setItem('classes', JSON.stringify(classes));
    } catch (error) { console.error('Could not persist classes to localStorage', error); }
  }, [classes]);

  useEffect(() => {
    try {
      localStorage.setItem('subjects', JSON.stringify(subjects));
    } catch (error) { console.error('Could not persist subjects to localStorage', error); }
  }, [subjects]);

  useEffect(() => {
    try {
      localStorage.setItem('units', JSON.stringify(units));
    } catch (error) { console.error('Could not persist units to localStorage', error); }
  }, [units]);

  useEffect(() => {
    try {
      localStorage.setItem('problemCategories', JSON.stringify(problemCategories));
    } catch (error) { console.error('Could not persist problem categories to localStorage', error); }
  }, [problemCategories]);

  useEffect(() => {
    try {
      localStorage.setItem('enrollments', JSON.stringify(enrollments));
    } catch (error) { console.error('Could not persist enrollments to localStorage', error); }
  }, [enrollments]);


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
    if (user.mobileNo && users.some(u => u.mobileNo === user.mobileNo)) {
        return false;
    }
    const newUser: User = { id: `user-${Date.now()}`, createdAt: new Date().toISOString(), active: true, ...user };
    if ((newUser.role === 'admin' || newUser.role === 'superadmin')) {
      newUser.permissions = ['lesson_editor'];
    }
    setUsers((prev) => [...prev, newUser]);
    return true;
  };

  const updateUser = (userId: string, updatedUserData: Partial<Omit<User, 'id'>>) => {
    if (updatedUserData.mobileNo && users.some(u => u.id !== userId && u.mobileNo === updatedUserData.mobileNo)) {
        return false;
    }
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
    return true;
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

  const addClass = (newClass: Omit<Class, 'id'>) => setClasses(prev => [...prev, { id: `class-${Date.now()}`, ...newClass }]);
  const updateClass = (classId: string, updatedData: Partial<Omit<Class, 'id'>>) => setClasses(prev => prev.map(c => c.id === classId ? { ...c, ...updatedData } : c));
  const deleteClass = (classId: string) => setClasses(prev => prev.filter(c => c.id !== classId));

  const addSubject = (newSubject: Omit<Subject, 'id'>) => setSubjects(prev => [...prev, { id: `subject-${Date.now()}`, ...newSubject }]);
  const updateSubject = (subjectId: string, updatedData: Partial<Omit<Subject, 'id'>>) => setSubjects(prev => prev.map(s => s.id === subjectId ? { ...s, ...updatedData } : s));
  const deleteSubject = (subjectId: string) => setSubjects(prev => prev.filter(s => s.id !== subjectId));

  const addUnit = (newUnit: Omit<Unit, 'id'>) => setUnits(prev => [...prev, { id: `unit-${Date.now()}`, ...newUnit }]);
  const updateUnit = (unitId: string, updatedData: Partial<Omit<Unit, 'id'>>) => setUnits(prev => prev.map(u => u.id === unitId ? { ...u, ...updatedData } : u));
  const deleteUnit = (unitId: string) => setUnits(prev => prev.filter(u => u.id !== unitId));

  const addProblemCategory = (newCategory: Omit<ProblemCategory, 'id'>) => setProblemCategories(prev => [...prev, { id: `pc-${Date.now()}`, ...newCategory }]);
  const updateProblemCategory = (categoryId: string, updatedData: Partial<Omit<ProblemCategory, 'id'>>) => setProblemCategories(prev => prev.map(c => c.id === categoryId ? { ...c, ...updatedData } : c));
  const deleteProblemCategory = (categoryId: string) => setProblemCategories(prev => prev.filter(c => c.id !== categoryId));

  const addEnrollment = (enrollment: Omit<Enrollment, 'id'>) => setEnrollments(prev => [...prev, { id: `enrol-${Date.now()}`, ...enrollment }]);
  const deleteEnrollment = (enrollmentId: string) => setEnrollments(prev => prev.filter(e => e.id !== enrollmentId));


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
    classes,
    addClass,
    updateClass,
    deleteClass,
    subjects,
    addSubject,
    updateSubject,
    deleteSubject,
    units,
    addUnit,
    updateUnit,
    deleteUnit,
    problemCategories,
    addProblemCategory,
    updateProblemCategory,
    deleteProblemCategory,
    enrollments,
    addEnrollment,
    deleteEnrollment,
  }), [currentUser, users, numericals, lessons, classes, subjects, units, problemCategories, enrollments]);

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
}
