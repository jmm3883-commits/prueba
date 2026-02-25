import React, { useState } from 'react';
import { Module, generateDefaultRAs } from '../data';
import { useApp } from '../context/AppContext';
import * as XLSX from 'xlsx';
import { Download, Upload, ArrowDownAZ, ArrowUpAZ } from 'lucide-react';

export const ModulesTab: React.FC = () => {
  const { modules, setModules } = useApp();
  const [sortConfig, setSortConfig] = useState<{ key: keyof Module; direction: 'asc' | 'desc' }>({ key: 'code', direction: 'asc' });

  const handleSort = (key: keyof Module, direction: 'asc' | 'desc') => {
    setSortConfig({ key, direction });
  };

  const sortedModules = [...modules].sort((a, b) => {
    const valA = a[sortConfig.key];
    const valB = b[sortConfig.key];
    
    if (typeof valA === 'string' && typeof valB === 'string') {
      return sortConfig.direction === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
    if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const direction = sortConfig.direction;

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

      const newModules: Module[] = data.map((row) => {
        const m: Module = {
          code: String(row['Codi'] || row['Codigo'] || ''),
          name: row['Nom'] || row['Nombre'] || '',
          course: parseInt(row['Curs'] || row['Curso'] || '1') as 1 | 2,
          totalHours: parseInt(row['Hores'] || row['Horas'] || '0'),
          raCount: parseInt(row['Nombre_RA'] || row['Numero_RA'] || '0'),
          ras: []
        };
        // Generate RAs if provided in columns RA1, Pes1, etc. or default
        // For simplicity, let's use default generation if not detailed
        m.ras = generateDefaultRAs(m);
        return m;
      }).filter(m => m.code && m.name);

      if (newModules.length > 0) {
        if (confirm(`Se han encontrado ${newModules.length} módulos. ¿Reemplazar?`)) {
          setModules(newModules);
        }
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h2 className="h4 mb-0">Gestión de Módulos</h2>
        <div className="btn-group flex-wrap">
          <button className="btn btn-outline-secondary btn-sm" onClick={() => handleSort('code', 'asc')}>Por Código</button>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => handleSort('name', 'asc')}>Nombre A-Z</button>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => handleSort('name', 'desc')}>Nombre Z-A</button>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => handleSort('course', 'asc')}>Por Curso</button>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => handleSort('totalHours', 'desc')}>Horas (Mayor)</button>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => handleSort('totalHours', 'asc')}>Horas (Menor)</button>
        </div>
        <label className="btn btn-primary btn-sm d-flex align-items-center gap-1 mb-0 cursor-pointer">
            <Upload size={16} /> Importar Excel
            <input type="file" hidden accept=".xlsx,.xls" onChange={handleFileUpload} />
        </label>
      </div>

      <div className="table-responsive">
        <table className="table table-striped table-hover table-sm">
          <thead className="table-light">
            <tr>
              <th onClick={() => handleSort('code', direction === 'asc' ? 'desc' : 'asc')} className="cursor-pointer">Código</th>
              <th onClick={() => handleSort('name', direction === 'asc' ? 'desc' : 'asc')} className="cursor-pointer">Nombre</th>
              <th onClick={() => handleSort('course', direction === 'asc' ? 'desc' : 'asc')} className="cursor-pointer">Curso</th>
              <th onClick={() => handleSort('totalHours', direction === 'asc' ? 'desc' : 'asc')} className="cursor-pointer">Horas</th>
              <th>RAs</th>
            </tr>
          </thead>
          <tbody>
            {sortedModules.map(mod => (
              <tr key={mod.code}>
                <td>{mod.code}</td>
                <td>{mod.name}</td>
                <td>{mod.course}º</td>
                <td>{mod.totalHours}h</td>
                <td>
                  <small>{mod.ras.length} RAs</small>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
