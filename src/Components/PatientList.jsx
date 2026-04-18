import { Search, User } from 'lucide-react';
import { useState } from 'react';

export function PatientList({ patients, selectedPatient, onSelectPatient }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.diagnosis.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Lista de Pacientes</h2>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Buscar pacientes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="space-y-2 max-h-[600px] overflow-y-auto">
        {filteredPatients.map((patient) => (
          <button
            key={patient.id}
            onClick={() => onSelectPatient(patient)}
            className={`w-full text-left p-4 rounded-lg transition-all ${
              selectedPatient?.id === patient.id
                ? 'bg-blue-50 border-2 border-blue-500'
                : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="bg-blue-100 rounded-full p-2 mt-1">
                <User className="text-blue-600" size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">{patient.name}</h3>
                <p className="text-sm text-gray-600 truncate">{patient.diagnosis}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-gray-500">Tamaño: {patient.tumorSize} cm</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    patient.status === 'shrinking' ? 'bg-green-100 text-green-700' :
                    patient.status === 'stable' ? 'bg-blue-100 text-blue-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {patient.status === 'shrinking' ? '↓ Decreciendo' :
                     patient.status === 'stable' ? '→ Estable' : '↑ Creciendo'}
                  </span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
