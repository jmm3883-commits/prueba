import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getEvaluationGrade, getOrdinaryQPROV } from '../utils';
import { GradeValue } from '../data';
import { Download } from 'lucide-react';
import * as XLSX from 'xlsx';

export const ReportCardTab: React.FC = () => {
  const { students, modules, grades } = useApp();
  const [selectedCourse, setSelectedCourse] = useState<string>('1');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  const filteredStudents = students.filter(s => s.course.toString() === selectedCourse);
  const student = students.find(s => s.id === selectedStudentId);
  const studentModules = student 
    ? modules.filter(m => m.course === student.course).sort((a, b) => a.code.localeCompare(b.code)) 
    : [];

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    
    // Create a sheet for the selected course
    const courseStudents = students.filter(s => s.course.toString() === selectedCourse);
    const courseModules = modules.filter(m => m.course.toString() === selectedCourse).sort((a, b) => a.code.localeCompare(b.code));

    const data: any[] = [];

    // Headers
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
            '', // QPROV columns empty for RA rows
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
    XLSX.utils.book_append_sheet(wb, ws, `Curso ${selectedCourse}`);
    XLSX.writeFile(wb, `Notas_Curso_${selectedCourse}.xlsx`);
  };

  return (
    <div>
      <div className="sticky-top bg-white p-3 border-bottom shadow-sm" style={{ zIndex: 1020, top: 0 }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <h2 className="h4 mb-0">Boletín de Notas</h2>
          
          <div className="d-flex align-items-center gap-3 flex-wrap justify-content-end flex-grow-1">
            <div className="d-flex align-items-center gap-2">
              <label className="form-label mb-0 fw-bold text-nowrap">Curso:</label>
              <select className="form-select form-select-sm" style={{width: '80px'}} value={selectedCourse} onChange={e => { setSelectedCourse(e.target.value); setSelectedStudentId(''); }}>
                <option value="1">1º</option>
                <option value="2">2º</option>
              </select>
            </div>

            <div className="d-flex align-items-center gap-2 flex-grow-1" style={{maxWidth: '300px'}}>
               <label className="form-label mb-0 fw-bold text-nowrap">Alumno:</label>
               <select className="form-select form-select-sm" value={selectedStudentId} onChange={e => setSelectedStudentId(e.target.value)}>
                <option value="">Seleccionar...</option>
                {filteredStudents.map(s => (
                  <option key={s.id} value={s.id}>{s.lastName}, {s.firstName}</option>
                ))}
              </select>
            </div>

            <button className="btn btn-success btn-sm d-flex align-items-center gap-2" onClick={handleExportExcel}>
              <Download size={16} /> Exportar Excel
            </button>
          </div>
        </div>
        {student && (
           <div className="mt-2 pt-2 border-top text-primary fw-bold">
              <span className="text-dark">Expediente:</span> {student.lastName}, {student.firstName} <span className="text-muted small">({student.course}º Curso)</span>
           </div>
        )}
      </div>

      <div className="p-4">
        {student && (
          <div className="table-responsive">
          <table className="table table-bordered table-sm align-middle text-center">
            <thead className="table-light">
              <tr>
                <th style={{width: '20%'}}>Mòdul</th>
                <th style={{width: '30%'}}>RA</th>
                <th style={{width: '5%'}}>Hores</th>
                <th style={{width: '5%'}}>Pes</th>
                <th style={{width: '10%'}}>1ª</th>
                <th style={{width: '10%'}}>2ª</th>
                <th style={{width: '10%'}}>3ª</th>
                <th style={{width: '10%'}}>Extra</th>
              </tr>
            </thead>
            <tbody>
              {studentModules.map(mod => {
                const modData = grades[student.id]?.[mod.code];
                const ras = mod.ras;
                const qprovOrd = getOrdinaryQPROV(modData, ras);

                return (
                  <React.Fragment key={mod.code}>
                    {ras.map((ra, idx) => {
                      const raGrades = modData?.raGrades[ra.id] || {};
                      return (
                        <tr key={ra.id}>
                          {idx === 0 && (
                            <td rowSpan={ras.length} className="align-middle text-start bg-light">
                              <div className="fw-bold">{mod.name}</div>
                              <div className="small text-muted">{mod.code}</div>
                              <div className="mt-2 pt-2 border-top">
                                <div className="d-flex justify-content-between align-items-center mb-1">
                                  <span className="small fw-bold">QPROV Ord:</span>
                                  <span className={`badge ${getCellBadgeClass(qprovOrd.grade)}`}>{qprovOrd.grade || '-'}</span>
                                </div>
                              </div>
                            </td>
                          )}
                          <td className="text-start small">{ra.name}</td>
                          <td>{ra.hours}</td>
                          <td>{Math.round(ra.weight)}%</td>
                          <td className={getCellClass(raGrades.eval1)}>{raGrades.eval1 || '-'}</td>
                          <td className={getCellClass(raGrades.eval2)}>{raGrades.eval2 || '-'}</td>
                          <td className={getCellClass(raGrades.eval3)}>{raGrades.eval3 || '-'}</td>
                          <td className={getCellClass(raGrades.extra)}>{raGrades.extra || '-'}</td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  );
};

const getCellClass = (grade?: GradeValue) => {
  if (!grade) return '';
  if (grade === 'NA' || grade === 'NP') return 'bg-danger text-white bg-opacity-75';
  if (grade.startsWith('A')) return 'bg-success text-white bg-opacity-75';
  return '';
};

const getCellBadgeClass = (grade?: GradeValue) => {
  if (!grade) return 'bg-secondary';
  if (grade === 'NA' || grade === 'NP') return 'bg-danger';
  if (grade.startsWith('A')) return 'bg-success';
  return 'bg-secondary';
};
