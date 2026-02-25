import { INITIAL_MODULES, INITIAL_STUDENTS, Student, Module, StudentModuleData } from './data';
import fs from 'fs';
import path from 'path';

// Simple JSON DB to avoid native binding issues with SQLite in some environments
const DB_FILE = process.env.NODE_ENV === 'production' ? '/tmp/grades_data.json' : 'grades_data.json';

interface DBData {
  students: Student[];
  modules: Module[];
  grades: Record<string, Record<string, StudentModuleData>>;
}

let dbData: DBData;

// Initialize DB
try {
  if (fs.existsSync(DB_FILE)) {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    dbData = JSON.parse(raw);
  } else {
    dbData = {
      students: INITIAL_STUDENTS,
      modules: INITIAL_MODULES,
      grades: {}
    };
    saveDb();
  }
} catch (err) {
  console.error('Error initializing DB, resetting to defaults:', err);
  dbData = {
    students: INITIAL_STUDENTS,
    modules: INITIAL_MODULES,
    grades: {}
  };
}

function saveDb() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2));
  } catch (err) {
    console.error('Error saving DB:', err);
  }
}

// Data Access Object
export const DAO = {
  getStudents: (): Student[] => {
    return dbData.students;
  },
  saveStudent: (student: Student) => {
    const idx = dbData.students.findIndex(s => s.id === student.id);
    if (idx >= 0) {
      dbData.students[idx] = student;
    } else {
      dbData.students.push(student);
    }
    saveDb();
  },
  getModules: (): Module[] => {
    return dbData.modules;
  },
  saveModule: (module: Module) => {
    const idx = dbData.modules.findIndex(m => m.code === module.code);
    if (idx >= 0) {
      dbData.modules[idx] = module;
    } else {
      dbData.modules.push(module);
    }
    saveDb();
  },
  getGrades: (): Record<string, Record<string, StudentModuleData>> => {
    return dbData.grades;
  },
  saveGrade: (studentId: string, moduleCode: string, data: StudentModuleData) => {
    if (!dbData.grades[studentId]) dbData.grades[studentId] = {};
    dbData.grades[studentId][moduleCode] = data;
    saveDb();
  }
};
