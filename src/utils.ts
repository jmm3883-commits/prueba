import { GradeValue, RA, StudentModuleData } from './data';

export const gradeToNumber = (grade: GradeValue): number => {
  if (!grade || grade === 'NP') return 0;
  if (grade === 'NA') return 2.5; // Treat NA as 2.5
  if (grade.startsWith('A')) {
    const num = parseInt(grade.substring(1));
    return isNaN(num) ? 0 : num;
  }
  return 0;
};

export const numberToGrade = (num: number): GradeValue => {
  if (num < 5) return 'NA';
  if (num >= 10) return 'A10';
  return `A${Math.floor(num)}` as GradeValue;
};

export const calculateQPROV = (
  raGrades: Record<string, GradeValue>,
  ras: RA[]
): number | null => {
  let weightedSum = 0;
  let totalWeightEvaluated = 0;

  for (const ra of ras) {
    const grade = raGrades[ra.id];
    if (grade && grade !== 'NP') {
      const numericGrade = gradeToNumber(grade);
      weightedSum += numericGrade * ra.weight;
      totalWeightEvaluated += ra.weight;
    }
  }

  if (totalWeightEvaluated === 0) return null;
  
  return weightedSum / totalWeightEvaluated;
};

export const getOrdinaryQPROV = (
  studentModuleData: StudentModuleData | undefined,
  ras: RA[]
): { qprov: number | null, grade: GradeValue } => {
  if (!studentModuleData) return { qprov: null, grade: '' };
  if (studentModuleData.convalidada) return { qprov: 5, grade: 'A5' };

  const currentRaGrades: Record<string, GradeValue> = {};

  ras.forEach(ra => {
    const grades = studentModuleData.raGrades[ra.id];
    // Find the first existing grade in ordinary sessions (eval1, eval2, eval3)
    // Since we enforce mutual exclusivity, there should be at most one.
    const grade = grades?.eval1 || grades?.eval2 || grades?.eval3;
    
    // Loss of continuous assessment logic: if active and no grade found, it's NA
    // But wait, loss of continuous assessment usually means they go to final/extra directly?
    // Or they get NA in ordinary.
    // "Cuando se activa, TODOS los RA que NO tengan nota en ordinarias se marcan como NA"
    if (studentModuleData.lossContinuousAssessment) {
       if (!grade) {
         currentRaGrades[ra.id] = 'NA';
       } else {
         currentRaGrades[ra.id] = grade;
       }
    } else if (grade) {
      currentRaGrades[ra.id] = grade;
    }
  });

  const qprov = calculateQPROV(currentRaGrades, ras);
  
  if (qprov === null) return { qprov: null, grade: '' };
  
  return { qprov, grade: numberToGrade(qprov) };
};

export const getEvaluationGrade = (
  studentModuleData: StudentModuleData | undefined,
  ras: RA[],
  evalKey: 'eval1' | 'eval2' | 'eval3' | 'extra'
): { qprov: number | null, grade: GradeValue } => {
  if (!studentModuleData) return { qprov: null, grade: '' };

  // If convalidada, return A5 (5)
  if (studentModuleData.convalidada) return { qprov: 5, grade: 'A5' };

  const currentRaGrades: Record<string, GradeValue> = {};

  ras.forEach(ra => {
    let grade = studentModuleData.raGrades[ra.id]?.[evalKey];
    
    // Loss of continuous assessment logic for ordinary evals
    if (studentModuleData.lossContinuousAssessment && evalKey !== 'extra') {
       if (!grade) grade = 'NA';
    }
    
    if (grade) {
      currentRaGrades[ra.id] = grade;
    }
  });

  const qprov = calculateQPROV(currentRaGrades, ras);
  
  if (qprov === null) return { qprov: null, grade: '' };
  
  return { qprov, grade: numberToGrade(qprov) };
};
