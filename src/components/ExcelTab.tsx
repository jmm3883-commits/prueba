import React from 'react';
import { useApp } from '../context/AppContext';
import { getEvaluationGrade, getOrdinaryQPROV } from '../utils';
import { Download } from 'lucide-react';
import * as XLSX from 'xlsx';

export const ExcelTab: React.FC = () => {
  const { students, modules, grades } = useApp();

  const handleExportAll = () => {
    const wb = XLSX.utils.book_new();
    
    // Group students by course
    const courses = ['1', '2'];
    
    courses.forEach(course => {
      const courseStudents = students.filter(s => s.course.toString() === course);
      const courseModules = modules.filter(m => m.course.toString() === course).sort((a, b) => a.code.localeCompare(b.code));
      
      if (courseStudents.length === 0) return;

      const data: any[] = [];
      const headers = ['Alumno', 'Módulo', 'RA', '1ª Aval', '2ª Aval', '3ª Aval', 'Extra', 'QPROV Ord', 'QPROV Extra'];
      data.push(headers);

      courseStudents.forEach(s => {
        courseModules.forEach(m => {
          const modData = grades[s.id]?.[m.code];
          const qprovOrd = getOrdinaryQPROV(modData, m.ras);
          const qprovExtra = getEvaluationGrade(modData, m.ras, 'extra');

          m.ras.forEach(ra => {
            const raGrades = modData?.raGrades[ra.id] || {};
            data.push([
              `${s.lastName}, ${s.firstName}`,
              m.code,
              ra.id,
              raGrades.eval1 || '',
              raGrades.eval2 || '',
              raGrades.eval3 || '',
              raGrades.extra || '',
              '', 
              ''
            ]);
          });
          
          // Summary row for module
          data.push([
            `${s.lastName}, ${s.firstName}`,
            m.code,
            'GLOBAL',
            '',
            '',
            '',
            '',
            qprovOrd.grade || '',
            qprovExtra.grade || ''
          ]);
        });
      });

      const ws = XLSX.utils.aoa_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, `Curso ${course}º`);
    });

    XLSX.writeFile(wb, `Notas_Completas_Todos_Cursos.xlsx`);
  };

  return (
    <div className="p-5 text-center">
      <div className="card shadow-sm mx-auto" style={{maxWidth: '600px'}}>
        <div className="card-body p-5">
          <Download size={48} className="text-success mb-3" />
          <h2 className="h4 mb-3">Exportar Calificaciones</h2>
          <p className="text-muted mb-4">
            Descarga un archivo Excel con todas las notas de todos los alumnos y cursos, organizadas por pestañas.
          </p>
          <button className="btn btn-success btn-lg d-inline-flex align-items-center gap-2" onClick={handleExportAll}>
            <Download size={20} /> Descargar Excel Completo
          </button>
        </div>
      </div>
    </div>
  );
};
