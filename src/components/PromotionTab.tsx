import React from 'react';
import { useApp } from '../context/AppContext';
import { getEvaluationGrade, gradeToNumber } from '../utils';
import { Module } from '../data';

export const PromotionTab: React.FC = () => {
  const { students, modules, grades } = useApp();
  
  // Filter 1st year students
  const students1st = students.filter(s => s.course === 1);
  const modules1st = modules.filter(m => m.course === 1);
  const totalHours1st = 825;
  const thresholdHours = 495; // 60%

  const getStudentPromotionData = (studentId: string) => {
    let passedHours = 0;
    const moduleResults = modules1st.map(mod => {
      const modData = grades[studentId]?.[mod.code];
      // Determine final grade: Extra > 3rd > 2nd > 1st
      // Actually, if Extra exists and is passed, passed.
      // If 3rd passed, passed.
      // We check the latest valid grade.
      // Or simply: if ANY evaluation QPROV >= 5? No, usually it's the final one.
      // Let's assume the "Final Grade" is the best of (3rd, Extra).
      // Or strictly: If Extra is present, use Extra. Else use 3rd.
      
      const q3 = getEvaluationGrade(modData, mod.ras, 'eval3');
      const qExtra = getEvaluationGrade(modData, mod.ras, 'extra');
      
      let finalGrade = q3.grade;
      let finalScore = q3.qprov || 0;

      if (qExtra.grade && qExtra.grade !== 'NP') {
        finalGrade = qExtra.grade;
        finalScore = qExtra.qprov || 0;
      }

      const passed = finalScore >= 5;
      if (passed) passedHours += mod.totalHours;

      return {
        code: mod.code,
        hours: mod.totalHours,
        finalGrade,
        passed
      };
    });

    return {
      passedHours,
      moduleResults,
      promotes: passedHours >= thresholdHours
    };
  };

  return (
    <div className="p-4">
      <h2 className="h4 mb-4">Promoción (1º a 2º)</h2>
      <div className="alert alert-info">
        <strong>Regla de promoción:</strong> Superar módulos que sumen al menos el 60% de las horas totales de 1º ({thresholdHours}h de {totalHours1st}h).
      </div>

      <div className="table-responsive">
        <table className="table table-bordered table-hover align-middle">
          <thead className="table-light">
            <tr>
              <th>Alumno</th>
              <th>Progreso Horas</th>
              <th>Promociona?</th>
              <th>Detalle Módulos (Superados/Total)</th>
            </tr>
          </thead>
          <tbody>
            {students1st.map(student => {
              const data = getStudentPromotionData(student.id);
              const percent = Math.min(100, (data.passedHours / totalHours1st) * 100);
              
              return (
                <tr key={student.id}>
                  <td className="fw-bold">{student.lastName}, {student.firstName}</td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <div className="progress flex-grow-1" style={{height: '20px'}}>
                        <div 
                          className={`progress-bar ${data.promotes ? 'bg-success' : 'bg-warning'}`} 
                          role="progressbar" 
                          style={{width: `${percent}%`}}
                        >
                          {data.passedHours}h
                        </div>
                      </div>
                      <span className="small text-muted">/ {totalHours1st}h</span>
                    </div>
                  </td>
                  <td className="text-center">
                    {data.promotes ? (
                      <span className="badge bg-success fs-6">SÍ</span>
                    ) : (
                      <span className="badge bg-danger fs-6">NO</span>
                    )}
                  </td>
                  <td>
                    <small>
                      {data.moduleResults.filter(m => m.passed).length} de {modules1st.length} módulos superados
                    </small>
                  </td>
                </tr>
              );
            })}
            {students1st.length === 0 && (
              <tr><td colSpan={4} className="text-center text-muted">No hay alumnos de 1º curso.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
