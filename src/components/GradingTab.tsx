import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GradeValue, RA, StudentModuleData } from '../data';
import { getEvaluationGrade, getOrdinaryQPROV } from '../utils';

export const GradingTab: React.FC = () => {
  const { students, modules, grades, updateGrade, activeSession, setActiveSession } = useApp();
  const [viewMode, setViewMode] = useState<'student' | 'module'>('student');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [selectedModuleCode, setSelectedModuleCode] = useState<string>('');
  
  const student = students.find(s => s.id === selectedStudentId);
  
  // For Module View
  const selectedModule = modules.find(m => m.code === selectedModuleCode);
  const enrolledStudents = selectedModule 
    ? students.filter(s => s.course === selectedModule.course).sort((a, b) => a.lastName.localeCompare(b.lastName))
    : [];

  // Filter modules by student course (for Student View)
  const availableModules = student 
    ? modules.filter(m => m.course === student.course)
    : [];

  const handleGradeChange = (studentId: string, moduleCode: string, raId: string, evalKey: 'eval1' | 'eval2' | 'eval3' | 'extra', value: GradeValue) => {
    const currentModuleGrades = grades[studentId]?.[moduleCode] || {
      convalidada: false,
      lossContinuousAssessment: false,
      raGrades: {}
    };

    const newRaGrades = { ...currentModuleGrades.raGrades };
    if (!newRaGrades[raId]) newRaGrades[raId] = {};
    
    newRaGrades[raId] = {
      ...newRaGrades[raId],
      [evalKey]: value
    };

    updateGrade(studentId, moduleCode, {
      ...currentModuleGrades,
      raGrades: newRaGrades
    });
  };

  const toggleConvalidada = (studentId: string, moduleCode: string) => {
    const current = grades[studentId]?.[moduleCode];
    updateModuleData(studentId, moduleCode, { convalidada: !current?.convalidada });
  };

  const toggleLossContinuous = (studentId: string, moduleCode: string) => {
    const current = grades[studentId]?.[moduleCode];
    updateModuleData(studentId, moduleCode, { lossContinuousAssessment: !current?.lossContinuousAssessment });
  };

  const updateModuleData = (studentId: string, moduleCode: string, updates: Partial<StudentModuleData>) => {
    const current = grades[studentId]?.[moduleCode] || { convalidada: false, lossContinuousAssessment: false, raGrades: {} };
    
    updateGrade(studentId, moduleCode, {
      ...current,
      ...updates
    });
  };

  return (
    <div className="d-flex flex-column h-100">
      {/* Sticky Header */}
      <div className="sticky-top bg-white p-3 border-bottom shadow-sm" style={{ zIndex: 1020, top: 0 }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div className="d-flex align-items-center gap-3">
            <h2 className="h4 mb-0">Calificaciones RA</h2>
            <div className="btn-group">
              <button 
                className={`btn btn-sm ${viewMode === 'student' ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => setViewMode('student')}
              >
                Por Alumno
              </button>
              <button 
                className={`btn btn-sm ${viewMode === 'module' ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => setViewMode('module')}
              >
                Por Módulo (Masivo)
              </button>
            </div>
          </div>
          
          <div className="d-flex align-items-center gap-2 bg-light p-2 rounded border">
            <span className="fw-bold text-primary small text-uppercase">Sesión Activa:</span>
            <div className="btn-group btn-group-sm">
              {['eval1', 'eval2', 'eval3', 'extra'].map((session) => (
                <button
                  key={session}
                  className={`btn ${activeSession === session ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setActiveSession(session as any)}
                >
                  {session === 'extra' ? 'Extra' : session.replace('eval', 'ª ')}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3">
          {viewMode === 'student' ? (
            <div className="d-flex align-items-center gap-2">
              <label className="form-label mb-0 fw-bold">Alumno:</label>
              <select className="form-select form-select-sm" style={{maxWidth: '300px'}} value={selectedStudentId} onChange={e => setSelectedStudentId(e.target.value)}>
                <option value="">Seleccionar Alumno...</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.lastName}, {s.firstName} ({s.course}º)</option>
                ))}
              </select>
            </div>
          ) : (
            <div className="d-flex align-items-center gap-2">
              <label className="form-label mb-0 fw-bold">Módulo:</label>
              <select className="form-select form-select-sm" style={{maxWidth: '400px'}} value={selectedModuleCode} onChange={e => setSelectedModuleCode(e.target.value)}>
                <option value="">Seleccionar Módulo...</option>
                {modules.sort((a,b) => a.code.localeCompare(b.code)).map(m => (
                  <option key={m.code} value={m.code}>{m.code} - {m.name} ({m.course}º)</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>
      
      {/* Content */}
      <div className="p-4 flex-grow-1">
        {viewMode === 'student' && student && (
          <div className="d-flex flex-column gap-4">
            {availableModules.map(module => {
              const moduleData = grades[student.id]?.[module.code];
              return (
                <div key={module.code} className="card shadow-sm">
                  <div className="card-header bg-light d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <h5 className="mb-0 h6">{module.code} - {module.name}</h5>
                    <div className="d-flex gap-3 align-items-center">
                      <div className="form-check form-switch mb-0">
                        <input className="form-check-input" type="checkbox" id={`convalidada-${module.code}`} 
                          checked={moduleData?.convalidada || false} onChange={() => toggleConvalidada(student.id, module.code)} />
                        <label className="form-check-label small" htmlFor={`convalidada-${module.code}`}>Convalidada</label>
                      </div>
                      <div className="form-check form-switch mb-0">
                        <input className="form-check-input" type="checkbox" id={`loss-${module.code}`} 
                          checked={moduleData?.lossContinuousAssessment || false} onChange={() => toggleLossContinuous(student.id, module.code)} />
                        <label className="form-check-label text-danger small" htmlFor={`loss-${module.code}`}>Pérdida Eval.</label>
                      </div>
                    </div>
                  </div>
                  <div className="card-body p-0 table-responsive">
                    <table className="table table-bordered mb-0 align-middle table-sm">
                      <thead className="table-light text-center">
                        <tr>
                          <th style={{width: '20%'}}>RA</th>
                          <th style={{width: '5%'}}>Hores</th>
                          <th style={{width: '5%'}}>Pes</th>
                          <th style={{width: '17.5%'}} className={activeSession === 'eval1' ? 'table-primary' : ''}>1ª Aval</th>
                          <th style={{width: '17.5%'}} className={activeSession === 'eval2' ? 'table-primary' : ''}>2ª Aval</th>
                          <th style={{width: '17.5%'}} className={activeSession === 'eval3' ? 'table-primary' : ''}>3ª Aval</th>
                          <th style={{width: '17.5%'}} className={activeSession === 'extra' ? 'table-primary' : ''}>Extra</th>
                        </tr>
                      </thead>
                      <tbody>
                        {module.ras.map(ra => {
                          const raGrades = moduleData?.raGrades[ra.id] || {};
                          
                          // Helper to check if a cell should be disabled
                          const isEditable = (session: string) => activeSession === session;
                          
                          // Check if RA has a grade in any OTHER ordinary session
                          const hasGradeInOtherOrdinary = (currentSession: string) => {
                            if (currentSession === 'extra') return false; // Extra is independent/recovery
                            const ordinarySessions = ['eval1', 'eval2', 'eval3'];
                            return ordinarySessions.some(s => s !== currentSession && raGrades[s as keyof typeof raGrades]);
                          };

                          return (
                            <tr key={ra.id}>
                              <td>
                                <div className="fw-bold small">{ra.id}</div>
                                <small className="text-muted" style={{fontSize: '0.75rem'}}>{ra.name}</small>
                              </td>
                              <td className="text-center small">{ra.hours}h</td>
                              <td className="text-center small">{Math.round(ra.weight)}%</td>
                              
                              {/* 1st Eval */}
                              <td className={`text-center ${activeSession === 'eval1' ? 'table-primary' : ''}`}>
                                <GradeSelect 
                                  value={raGrades.eval1} 
                                  onChange={v => handleGradeChange(student.id, module.code, ra.id, 'eval1', v)} 
                                  disabled={!isEditable('eval1') || hasGradeInOtherOrdinary('eval1')}
                                  options={['NA', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10']}
                                />
                              </td>

                              {/* 2nd Eval */}
                              <td className={`text-center ${activeSession === 'eval2' ? 'table-primary' : ''}`}>
                                <GradeSelect 
                                  value={raGrades.eval2} 
                                  onChange={v => handleGradeChange(student.id, module.code, ra.id, 'eval2', v)} 
                                  disabled={!isEditable('eval2') || hasGradeInOtherOrdinary('eval2')}
                                  options={['NA', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10']}
                                />
                              </td>

                              {/* 3rd Eval */}
                              <td className={`text-center ${activeSession === 'eval3' ? 'table-primary' : ''}`}>
                                <GradeSelect 
                                  value={raGrades.eval3} 
                                  onChange={v => handleGradeChange(student.id, module.code, ra.id, 'eval3', v)} 
                                  disabled={!isEditable('eval3') || hasGradeInOtherOrdinary('eval3')}
                                  options={['NA', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10']}
                                />
                              </td>

                              {/* Extra */}
                              <td className={`text-center ${activeSession === 'extra' ? 'table-primary' : ''}`}>
                                <GradeSelect 
                                  value={raGrades.extra} 
                                  onChange={v => handleGradeChange(student.id, module.code, ra.id, 'extra', v)} 
                                  disabled={!isEditable('extra')}
                                  options={['NP', 'NA', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10']}
                                />
                              </td>
                            </tr>
                          );
                        })}
                        {/* QPROV Row */}
                        <tr className="table-secondary fw-bold">
                          <td colSpan={3} className="text-end small">QPROV Ordinaria:</td>
                          <td colSpan={3} className="text-center">
                             {getOrdinaryQPROV(moduleData, module.ras).grade || '-'}
                          </td>
                          <td className="text-center">
                            {getEvaluationGrade(moduleData, module.ras, 'extra').grade || '-'}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {viewMode === 'module' && selectedModule && (
          <div className="card shadow-sm h-100 d-flex flex-column">
            <div className="card-header bg-light flex-shrink-0">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">{selectedModule.code} - {selectedModule.name}</h5>
                <span className="badge bg-primary">
                  Sesión Activa: {activeSession === 'extra' ? 'Extraordinaria' : activeSession.replace('eval', 'ª Evaluación')}
                </span>
              </div>
            </div>
            <div className="table-responsive flex-grow-1" style={{ maxHeight: 'calc(100vh - 220px)', overflowY: 'auto' }}>
              <table className="table table-bordered table-hover mb-0 align-middle table-sm text-center">
                <thead className="table-light sticky-top" style={{top: 0, zIndex: 10}}>
                  <tr>
                    <th rowSpan={2} className="text-start bg-light sticky-start" style={{minWidth: '200px', position: 'sticky', left: 0, zIndex: 20}}>Alumno</th>
                    {selectedModule.ras.map(ra => (
                      <th key={ra.id} colSpan={4} style={{minWidth: '320px'}} className="text-center border-bottom-0">
                        <div>{ra.id}</div>
                        <small className="fw-normal text-muted" style={{fontSize: '0.65rem'}}>{Math.round(ra.weight)}%</small>
                      </th>
                    ))}
                    <th rowSpan={2} className="table-secondary" style={{width: '80px'}}>QPROV</th>
                  </tr>
                  <tr>
                    {selectedModule.ras.map(ra => (
                      <React.Fragment key={`${ra.id}-subheaders`}>
                        <th className={`small ${activeSession === 'eval1' ? 'table-primary' : ''}`} style={{minWidth: '80px'}}>1ª</th>
                        <th className={`small ${activeSession === 'eval2' ? 'table-primary' : ''}`} style={{minWidth: '80px'}}>2ª</th>
                        <th className={`small ${activeSession === 'eval3' ? 'table-primary' : ''}`} style={{minWidth: '80px'}}>3ª</th>
                        <th className={`small ${activeSession === 'extra' ? 'table-primary' : ''}`} style={{minWidth: '80px'}}>Ext</th>
                      </React.Fragment>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {enrolledStudents.map(student => {
                    const moduleData = grades[student.id]?.[selectedModule.code];
                    const qprov = activeSession === 'extra' 
                      ? getEvaluationGrade(moduleData, selectedModule.ras, 'extra')
                      : getOrdinaryQPROV(moduleData, selectedModule.ras);

                    return (
                      <tr key={student.id}>
                        <td className="text-start fw-bold bg-white sticky-start" style={{position: 'sticky', left: 0, zIndex: 5}}>
                          {student.lastName}, {student.firstName}
                        </td>
                        {selectedModule.ras.map(ra => {
                          const raGrades = moduleData?.raGrades[ra.id] || {};
                          
                          // Check mutual exclusivity for ordinary sessions
                          const hasOtherOrdinary = activeSession !== 'extra' && 
                            ['eval1', 'eval2', 'eval3'].some(s => s !== activeSession && raGrades[s as keyof typeof raGrades]);

                          return (
                            <React.Fragment key={ra.id}>
                              {/* 1st Eval */}
                              <td className={activeSession === 'eval1' ? 'table-primary' : ''}>
                                <GradeSelect 
                                  value={raGrades.eval1} 
                                  onChange={v => handleGradeChange(student.id, selectedModule.code, ra.id, 'eval1', v)}
                                  disabled={activeSession !== 'eval1' || hasOtherOrdinary}
                                  options={['NA', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10']}
                                />
                              </td>
                              {/* 2nd Eval */}
                              <td className={activeSession === 'eval2' ? 'table-primary' : ''}>
                                <GradeSelect 
                                  value={raGrades.eval2} 
                                  onChange={v => handleGradeChange(student.id, selectedModule.code, ra.id, 'eval2', v)}
                                  disabled={activeSession !== 'eval2' || hasOtherOrdinary}
                                  options={['NA', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10']}
                                />
                              </td>
                              {/* 3rd Eval */}
                              <td className={activeSession === 'eval3' ? 'table-primary' : ''}>
                                <GradeSelect 
                                  value={raGrades.eval3} 
                                  onChange={v => handleGradeChange(student.id, selectedModule.code, ra.id, 'eval3', v)}
                                  disabled={activeSession !== 'eval3' || hasOtherOrdinary}
                                  options={['NA', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10']}
                                />
                              </td>
                              {/* Extra */}
                              <td className={activeSession === 'extra' ? 'table-primary' : ''}>
                                <GradeSelect 
                                  value={raGrades.extra} 
                                  onChange={v => handleGradeChange(student.id, selectedModule.code, ra.id, 'extra', v)}
                                  disabled={activeSession !== 'extra'}
                                  options={['NP', 'NA', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10']}
                                />
                              </td>
                            </React.Fragment>
                          );
                        })}
                        <td className="table-secondary fw-bold">
                          {qprov.grade || '-'}
                        </td>
                      </tr>
                    );
                  })}
                  {enrolledStudents.length === 0 && (
                    <tr>
                      <td colSpan={selectedModule.ras.length * 4 + 2} className="text-muted py-4">
                        No hay alumnos matriculados en este curso ({selectedModule.course}º).
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const GradeSelect: React.FC<{
  value?: GradeValue;
  onChange: (val: GradeValue) => void;
  options: string[];
  disabled?: boolean;
}> = ({ value, onChange, options, disabled }) => (
  <select 
    className={`form-select form-select-sm mx-auto ${value === 'NA' ? 'text-danger fw-bold' : value && value !== 'NP' ? 'text-success fw-bold' : ''}`}
    style={{maxWidth: '100px', fontSize: '0.85rem'}}
    value={value || ''} 
    onChange={e => onChange(e.target.value as GradeValue)}
    disabled={disabled}
  >
    <option value="">-</option>
    {options.map(o => <option key={o} value={o}>{o}</option>)}
  </select>
);
