import { useState } from 'react';
import { Users, Upload, History, TrendingUp, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { PatientList } from './PatientList';
import { TumorChart } from './TumorChart';
import { ImageUpload } from './ImageUpload';
import { PatientHistory } from './PatientHistory';
import { PDFReport } from './PDFReport';
import { AppointmentModal } from './Appointmentmodal';

export function Dashboard({
  patients = [],
  selectedPatient,
  onSelectPatient,
  onCreateAppointment,
  onReporteCreado,
  doctor,
  token,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showAppointment, setShowAppointment] = useState(false);

  const tabs = [
    { id: 'overview', label: 'Resumen', icon: Users },
    { id: 'chart', label: 'Gráfica de Evolución', icon: TrendingUp },
    { id: 'upload', label: 'Subir Radiografía', icon: Upload },
    { id: 'history', label: 'Historial', icon: History },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard Médico</h1>
          <p className="text-gray-600">Sistema de seguimiento de tumores LEMINIS</p>
        </div>

        <div className="flex gap-8 items-start">
          {/* Sidebar */}
          <div className={`relative transition-all duration-300 flex-shrink-0 ${sidebarOpen ? 'w-80' : 'w-0'}`}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-white border border-gray-200 shadow-md rounded-full p-1.5 hover:bg-gray-50 transition-colors"
            >
              {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
            </button>
            <div className={`overflow-hidden transition-all duration-300 ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
              <PatientList
                patients={patients}
                selectedPatient={selectedPatient}
                onSelectPatient={(p) => { onSelectPatient(p); setActiveTab('overview'); }}
              />
            </div>
          </div>

          {/* Main */}
          <div className="flex-1 min-w-0">
            {selectedPatient ? (
              <div className="bg-white rounded-xl shadow-lg">
                {/* Patient Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">{selectedPatient.name}</h2>
                      <p className="text-gray-600">{selectedPatient.diagnosis}</p>
                      <div className="flex gap-4 mt-2 text-sm">
                        <span className="text-gray-500">Doctor: {doctor?.nombre || 'Sin sesión'}</span>
                        <span className="text-gray-500">
                          Volumen actual: {selectedPatient.volumen_mm3 ? `${selectedPatient.volumen_mm3.toFixed(1)} mm³` : '-'}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        selectedPatient.status === 'shrinking' ? 'bg-green-100 text-green-700' :
                        selectedPatient.status === 'stable' ? 'bg-blue-100 text-blue-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {selectedPatient.status === 'shrinking' ? 'Decreciendo' :
                         selectedPatient.status === 'stable' ? 'Estable' : 'Creciendo'}
                      </span>
                      <PDFReport patient={selectedPatient} />
                      <button
                        onClick={() => setShowAppointment(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
                      >
                        <Calendar size={20} />
                        Generar Cita
                      </button>
                    </div>
                  </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200">
                  <div className="flex gap-1 px-6">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                            activeTab === tab.id
                              ? 'border-blue-600 text-blue-600'
                              : 'border-transparent text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          <Icon size={18} />
                          <span className="font-medium">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tab Content */}
                <div className="p-6">
                  {activeTab === 'overview' && (
                    <div className="space-y-6">
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <Calendar className="text-blue-600" size={20} />
                            <p className="text-sm text-gray-600">Último Chequeo</p>
                          </div>
                          <p className="text-xl font-bold text-gray-900">{selectedPatient.lastCheckup || 'N/A'}</p>
                        </div>
                        <div className="bg-green-50 p-4 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="text-green-600" size={20} />
                            <p className="text-sm text-gray-600">Volumen Actual</p>
                          </div>
                          <p className="text-xl font-bold text-gray-900">
                            {selectedPatient.volumen_mm3 ? `${selectedPatient.volumen_mm3.toFixed(1)} mm³` : 'Sin datos'}
                          </p>
                        </div>
                        <div className="bg-purple-50 p-4 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <History className="text-purple-600" size={20} />
                            <p className="text-sm text-gray-600">Estudios Totales</p>
                          </div>
                          <p className="text-xl font-bold text-gray-900">{selectedPatient.history?.length || 0}</p>
                        </div>
                      </div>

                      {selectedPatient.grafica_b64 && (
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h3 className="font-bold text-gray-900 mb-3">Última Gráfica Gompertz</h3>
                          <img
                            src={`data:image/png;base64,${selectedPatient.grafica_b64}`}
                            alt="Gráfica Gompertz"
                            className="w-full rounded-lg"
                          />
                        </div>
                      )}

                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h3 className="font-bold text-gray-900 mb-2">Notas</h3>
                        <p className="text-gray-700">{selectedPatient.notes || 'Sin notas'}</p>
                      </div>
                    </div>
                  )}
                  {activeTab === 'chart' && <TumorChart patient={selectedPatient} />}
                  {activeTab === 'upload' && (
                    <ImageUpload
                      patient={selectedPatient}
                      token={token}
                      onReporteCreado={(reporte) => {
                        if (onReporteCreado) onReporteCreado(selectedPatient.id_paciente, reporte);
                        setActiveTab('chart');
                      }}
                    />
                  )}
                  {activeTab === 'history' && <PatientHistory patient={selectedPatient} />}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <Users className="mx-auto text-gray-400 mb-4" size={64} />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Selecciona un Paciente</h3>
                <p className="text-gray-600">Elige un paciente de la lista para ver su información</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showAppointment && (
        <AppointmentModal
          patient={selectedPatient}
          onCreateAppointment={onCreateAppointment}
          onClose={() => setShowAppointment(false)}
        />
      )}
    </div>
  );
}