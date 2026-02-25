/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { StudentsTab } from './components/StudentsTab';
import { ModulesTab } from './components/ModulesTab';
import { GradingTab } from './components/GradingTab';
import { ReportCardTab } from './components/ReportCardTab';
import { PromotionTab } from './components/PromotionTab';
import { ExcelTab } from './components/ExcelTab';
import { Users, BookOpen, Edit, FileText, GraduationCap, FileSpreadsheet } from 'lucide-react';

function AppContent() {
  const [activeTab, setActiveTab] = useState<'students' | 'modules' | 'grading' | 'report' | 'promotion' | 'excel'>('students');

  const renderTab = () => {
    switch (activeTab) {
      case 'students': return <StudentsTab />;
      case 'modules': return <ModulesTab />;
      case 'grading': return <GradingTab />;
      case 'report': return <ReportCardTab />;
      case 'promotion': return <PromotionTab />;
      case 'excel': return <ExcelTab />;
      default: return <StudentsTab />;
    }
  };

  return (
    <div className="container-fluid p-0 min-vh-100 d-flex flex-column bg-light">
      <header className="bg-primary text-white p-3 shadow-sm">
        <div className="container d-flex justify-content-between align-items-center">
          <h1 className="h5 mb-0 fw-bold">Gestor CFGM Actividades Comerciales</h1>
          <span className="badge bg-white text-primary">v1.0</span>
        </div>
      </header>

      <div className="d-flex flex-grow-1">
        {/* Sidebar Navigation */}
        <nav className="bg-white border-end shadow-sm d-flex flex-column p-3" style={{ width: '250px', minWidth: '250px' }}>
          <div className="nav flex-column nav-pills gap-2">
            <button 
              className={`nav-link d-flex align-items-center gap-2 ${activeTab === 'students' ? 'active' : ''}`}
              onClick={() => setActiveTab('students')}
            >
              <Users size={18} /> Alumnos
            </button>
            <button 
              className={`nav-link d-flex align-items-center gap-2 ${activeTab === 'modules' ? 'active' : ''}`}
              onClick={() => setActiveTab('modules')}
            >
              <BookOpen size={18} /> Módulos
            </button>
            <button 
              className={`nav-link d-flex align-items-center gap-2 ${activeTab === 'grading' ? 'active' : ''}`}
              onClick={() => setActiveTab('grading')}
            >
              <Edit size={18} /> Calificaciones RA
            </button>
            <button 
              className={`nav-link d-flex align-items-center gap-2 ${activeTab === 'report' ? 'active' : ''}`}
              onClick={() => setActiveTab('report')}
            >
              <FileText size={18} /> Boletín Notas
            </button>
            <button 
              className={`nav-link d-flex align-items-center gap-2 ${activeTab === 'promotion' ? 'active' : ''}`}
              onClick={() => setActiveTab('promotion')}
            >
              <GraduationCap size={18} /> Promoción
            </button>
            <button 
              className={`nav-link d-flex align-items-center gap-2 ${activeTab === 'excel' ? 'active' : ''}`}
              onClick={() => setActiveTab('excel')}
            >
              <FileSpreadsheet size={18} /> Excel
            </button>
          </div>
          
          <div className="mt-auto pt-4 border-top">
            <small className="text-muted d-block text-center">
              &copy; 2026 CFGM AC
            </small>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-grow-1 overflow-auto bg-white m-3 rounded shadow-sm border">
          {renderTab()}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
