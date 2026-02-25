import React, { useState } from 'react';
import { Student } from '../data';
import { useApp } from '../context/AppContext';
import * as XLSX from 'xlsx';
import { Download, Upload, ArrowDownAZ, ArrowUpAZ, ArrowDownUp } from 'lucide-react';

export const StudentsTab: React.FC = () => {
  const { students, setStudents } = useApp();
  const [sortConfig, setSortConfig] = useState<{ key: 'firstName' | 'lastName'; direction: 'asc' | 'desc' }>({ key: 'lastName', direction: 'asc' });

  const handleSort = (key: 'firstName' | 'lastName', direction: 'asc' | 'desc') => {
    setSortConfig({ key, direction });
  };

  const sortedStudents = [...students].sort((a, b) => {
    const valA = a[sortConfig.key].toLowerCase();
    const valB = b[sortConfig.key].toLowerCase();
    if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
    if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws) as any[];

      // Validate and map
      const newStudents: Student[] = data.map((row, index) => ({
        id: Date.now().toString() + index,
        firstName: row['Nom'] || row['Nombre'] || '',
        lastName: row['Cognoms'] || row['Apellidos'] || '',
        email: row['Email'] || '',
        course: parseInt(row['Curs'] || row['Curso'] || '1') as 1 | 2,
      })).filter(s => s.firstName && s.lastName);

      if (newStudents.length > 0) {
        if (confirm(`Se han encontrado ${newStudents.length} alumnos. ¿Desea reemplazar la lista actual o añadir? (Aceptar = Reemplazar, Cancelar = Añadir)`)) {
          setStudents(newStudents);
        } else {
          setStudents([...students, ...newStudents]);
        }
      } else {
        alert('No se encontraron alumnos válidos en el archivo.');
      }
    };
    reader.readAsBinaryString(file);
  };

  const downloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([{ Nom: 'Joan', Cognoms: 'Garcia', Email: 'joan@example.com', Curs: 1 }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Alumnes");
    XLSX.writeFile(wb, "plantilla_alumnes.xlsx");
  };

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h2 className="h4 mb-0">Gestión de Alumnos</h2>
        <div className="btn-group">
          <button className="btn btn-outline-secondary btn-sm" onClick={() => handleSort('firstName', 'asc')}>
            <ArrowDownAZ size={16} /> Nombre A-Z
          </button>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => handleSort('firstName', 'desc')}>
            <ArrowUpAZ size={16} /> Nombre Z-A
          </button>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => handleSort('lastName', 'asc')}>
            <ArrowDownAZ size={16} /> Apellido A-Z
          </button>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => handleSort('lastName', 'desc')}>
            <ArrowUpAZ size={16} /> Apellido Z-A
          </button>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-success btn-sm d-flex align-items-center gap-1" onClick={downloadTemplate}>
            <Download size={16} /> Plantilla
          </button>
          <label className="btn btn-primary btn-sm d-flex align-items-center gap-1 mb-0 cursor-pointer">
            <Upload size={16} /> Importar Excel
            <input type="file" hidden accept=".xlsx,.xls" onChange={handleFileUpload} />
          </label>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="table-light">
            <tr>
              <th onClick={() => handleSort('firstName', sortConfig.direction === 'asc' ? 'desc' : 'asc')} style={{cursor: 'pointer'}}>
                Nombre {sortConfig.key === 'firstName' && (sortConfig.direction === 'asc' ? '↓' : '↑')}
              </th>
              <th onClick={() => handleSort('lastName', sortConfig.direction === 'asc' ? 'desc' : 'asc')} style={{cursor: 'pointer'}}>
                Apellidos {sortConfig.key === 'lastName' && (sortConfig.direction === 'asc' ? '↓' : '↑')}
              </th>
              <th>Email</th>
              <th>Curso</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {sortedStudents.map(student => (
              <tr key={student.id}>
                <td>{student.firstName}</td>
                <td>{student.lastName}</td>
                <td>{student.email}</td>
                <td>{student.course}º</td>
                <td>
                  <button className="btn btn-danger btn-sm" onClick={() => {
                    if(confirm('¿Eliminar alumno?')) {
                      setStudents(students.filter(s => s.id !== student.id));
                    }
                  }}>Eliminar</button>
                </td>
              </tr>
            ))}
            {sortedStudents.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted">No hay alumnos registrados.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
