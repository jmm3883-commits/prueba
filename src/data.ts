export interface RA {
  id: string;
  name: string;
  hours: number;
  weight: number; // Percentage (0-100)
}

export interface Module {
  code: string;
  name: string;
  course: 1 | 2;
  totalHours: number;
  raCount: number;
  ras: RA[];
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  course: 1 | 2;
}

export type GradeValue = 'NA' | 'A5' | 'A6' | 'A7' | 'A8' | 'A9' | 'A10' | 'NP' | '';

export interface GradeEntry {
  eval1?: GradeValue;
  eval2?: GradeValue;
  eval3?: GradeValue;
  extra?: GradeValue;
}

export interface StudentModuleData {
  convalidada: boolean;
  lossContinuousAssessment: boolean;
  aiComment?: string;
  raGrades: Record<string, GradeEntry>; // Key is RA ID (e.g., "RA1")
}

export interface AppData {
  students: Student[];
  modules: Module[];
  grades: Record<string, Record<string, StudentModuleData>>; // studentId -> moduleCode -> data
}

export const INITIAL_MODULES: Module[] = [
  // 1st Course
  { code: '1227', name: "Gestió d'un petit comerç", course: 1, totalHours: 99, raCount: 8, ras: [] },
  { code: '1228', name: "Tècniques de magatzem", course: 1, totalHours: 66, raCount: 7, ras: [] },
  { code: '1229', name: "Gestió de compres", course: 1, totalHours: 66, raCount: 6, ras: [] },
  { code: '1231', name: "Dinamització del punt de venda", course: 1, totalHours: 99, raCount: 6, ras: [] },
  { code: '1233', name: "Aplicacions informàtiques per al comerç", course: 1, totalHours: 99, raCount: 6, ras: [] },
  { code: '1234', name: "Serveis d'atenció comercial", course: 1, totalHours: 66, raCount: 6, ras: [] },
  { code: '1235', name: "Comerç electrònic", course: 1, totalHours: 66, raCount: 5, ras: [] },
  { code: 'C056', name: "Català / Aranès professional", course: 1, totalHours: 66, raCount: 4, ras: [] },
  { code: '0156', name: "Anglès professional", course: 1, totalHours: 66, raCount: 5, ras: [] },
  { code: '1708', name: "Sostenibilitat aplicada al sistema productiu", course: 1, totalHours: 33, raCount: 6, ras: [] },
  { code: '1709', name: "Itinerari personal per a l'ocupabilitat I", course: 1, totalHours: 99, raCount: 5, ras: [] },
  // 2nd Course
  { code: '1226', name: "Màrqueting en l'activitat comercial", course: 2, totalHours: 99, raCount: 8, ras: [] },
  { code: '1230', name: "Venda tècnica", course: 2, totalHours: 99, raCount: 7, ras: [] },
  { code: '1232', name: "Processos de venda", course: 2, totalHours: 99, raCount: 7, ras: [] },
  { code: '1664', name: "Digitalització aplicada als sectors productius", course: 2, totalHours: 33, raCount: 5, ras: [] },
  { code: '1710', name: "Itinerari personal per a l'ocupabilitat II", course: 2, totalHours: 66, raCount: 5, ras: [] },
  { code: '1713', name: "Projecte intermodular", course: 2, totalHours: 198, raCount: 1, ras: [] },
  { code: 'C019', name: "Activitats logístiques del transport de mercaderies (MP optatiu)", course: 2, totalHours: 99, raCount: 12, ras: [] },
];

export const INITIAL_STUDENTS: Student[] = [
  { id: '1', firstName: 'Ana', lastName: 'García Martínez', email: 'ana@email.com', course: 1 },
  { id: '2', firstName: 'Carlos', lastName: 'López Ruiz', email: 'carlos@email.com', course: 1 },
  { id: '3', firstName: 'Marta', lastName: 'Sánchez Pérez', email: 'marta@email.com', course: 1 },
  { id: '4', firstName: 'Jordi', lastName: 'Puig Vernet', email: 'jordi@email.com', course: 1 },
  { id: '5', firstName: 'Laia', lastName: 'Soler Costa', email: 'laia@email.com', course: 1 },
  { id: '6', firstName: 'Javier', lastName: 'Martín Gómez', email: 'javier@email.com', course: 2 },
  { id: '7', firstName: 'Laura', lastName: 'Fernández Díaz', email: 'laura@email.com', course: 2 },
  { id: '8', firstName: 'Marc', lastName: 'Viladecans Puig', email: 'marc@email.com', course: 2 },
];

// Helper to generate default RAs
export const generateDefaultRAs = (module: Module): RA[] => {
  const ras: RA[] = [];
  const hoursPerRA = Math.floor(module.totalHours / module.raCount);
  const remainderHours = module.totalHours % module.raCount;
  const weightPerRA = 100 / module.raCount;

  for (let i = 1; i <= module.raCount; i++) {
    ras.push({
      id: `RA${i}`,
      name: `Resultat d'Aprenentatge ${i}`,
      hours: i <= remainderHours ? hoursPerRA + 1 : hoursPerRA,
      weight: weightPerRA,
    });
  }
  return ras;
};

// Initialize modules with RAs
INITIAL_MODULES.forEach(m => {
  if (m.ras.length === 0) {
    m.ras = generateDefaultRAs(m);
  }
});
