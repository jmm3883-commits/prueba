import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppData, INITIAL_MODULES, INITIAL_STUDENTS, Module, Student, StudentModuleData } from '../data';

interface AppContextType {
  students: Student[];
  setStudents: (students: Student[]) => void;
  modules: Module[];
  setModules: (modules: Module[]) => void;
  grades: Record<string, Record<string, StudentModuleData>>;
  setGrades: (grades: Record<string, Record<string, StudentModuleData>>) => void;
  updateGrade: (studentId: string, moduleCode: string, data: StudentModuleData) => void;
  activeSession: 'eval1' | 'eval2' | 'eval3' | 'extra';
  setActiveSession: (session: 'eval1' | 'eval2' | 'eval3' | 'extra') => void;
  resetData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [students, setStudentsState] = useState<Student[]>([]);
  const [modules, setModulesState] = useState<Module[]>([]);
  const [grades, setGradesState] = useState<Record<string, Record<string, StudentModuleData>>>({});
  const [activeSession, setActiveSession] = useState<'eval1' | 'eval2' | 'eval3' | 'extra'>('eval1');

  // Load initial data from API
  useEffect(() => {
    fetch('/api/data')
      .then(res => res.json())
      .then(data => {
        setStudentsState(data.students || INITIAL_STUDENTS);
        setModulesState(data.modules || INITIAL_MODULES);
        setGradesState(data.grades || {});
      })
      .catch(err => console.error('Failed to load data:', err));
  }, []);

  const setStudents = (newStudents: Student[]) => {
    setStudentsState(newStudents);
    // In a real app, we'd save each changed student individually or batch save
    // For simplicity here, we assume this is rarely called in bulk
    newStudents.forEach(s => {
      fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(s)
      });
    });
  };

  const setModules = (newModules: Module[]) => {
    setModulesState(newModules);
    newModules.forEach(m => {
      fetch('/api/modules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(m)
      });
    });
  };

  // Legacy setGrades - tries to find what changed or just updates local state
  // We encourage using updateGrade instead
  const setGrades = (newGrades: Record<string, Record<string, StudentModuleData>>) => {
    setGradesState(newGrades);
    // Warning: This doesn't persist to DB because it's too hard to diff
    // Components should use updateGrade for persistence
    console.warn('setGrades called - changes might not persist if not using updateGrade');
  };

  const updateGrade = (studentId: string, moduleCode: string, data: StudentModuleData) => {
    // 1. Optimistic update
    setGradesState(prev => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [moduleCode]: data
      }
    }));

    // 2. Persist to DB
    fetch(`/api/grades/${studentId}/${moduleCode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).catch(err => console.error('Failed to save grade:', err));
  };

  const resetData = () => {
    // Reset logic would need API support, skipping for now as it's dev-only feature usually
    setStudentsState(INITIAL_STUDENTS);
    setModulesState(INITIAL_MODULES);
    setGradesState({});
  };

  return (
    <AppContext.Provider value={{ students, setStudents, modules, setModules, grades, setGrades, updateGrade, activeSession, setActiveSession, resetData }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
