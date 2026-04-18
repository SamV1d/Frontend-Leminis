import { Calendar, TrendingDown, TrendingUp, Minus } from 'lucide-react';

export function PatientHistory({ patient }) {
  if (!patient?.history || patient.history.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Sin historial disponible</p>
        <p className="text-gray-400 text-sm mt-2">Sube un archivo DICOM para generar el primer registro</p>
      </div>
    );
  }

  const sortedHistory = [...patient.history].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const getChangeIcon = (currentSize, previousSize) => {
    if (!previousSize) return <Minus className="text-gray-500" size={20} />;
    if (currentSize < previousSize) return <TrendingDown className="text-green-500" size={20} />;
    if (currentSize > previousSize) return <TrendingUp className="text-red-500" size={20} />;
    return <Minus className="text-blue-500" size={20} />;
  };

  const getChangeText = (currentSize, previousSize) => {
    if (!previousSize) return 'Diagnóstico inicial';
    const diff = currentSize - previousSize;
    if (diff === 0) return 'Sin cambios';
    const percentage = ((diff / previousSize) * 100).toFixed(1);
    return diff > 0 ? `+${percentage}%` : `${percentage}%`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900">Historial Completo del Paciente</h3>
        <span className="text-sm text-gray-600">{sortedHistory.length} registros totales</span>
      </div>

      <div className="space-y-4">
        {sortedHistory.map((entry, index) => {
          const previousEntry = sortedHistory[index + 1];
          const isLatest = index === 0;

          return (
            <div
              key={`${entry.date}-${index}`}
              className={`border-l-4 pl-6 pb-6 relative ${isLatest ? 'border-blue-500' : 'border-gray-300'}`}
            >
              <div className={`absolute left-0 top-0 w-4 h-4 rounded-full -ml-2 ${isLatest ? 'bg-blue-500' : 'bg-gray-300'}`} />

              <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <Calendar className="text-gray-500" size={20} />
                    <div>
                      <p className="font-semibold text-gray-900">
                        {new Date(entry.date).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                      {isLatest && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                          Más reciente
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">{entry.size} cm</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  {getChangeIcon(entry.size, previousEntry?.size)}
                  <span className={`text-sm font-medium ${
                    !previousEntry ? 'text-gray-600' :
                    entry.size < previousEntry.size ? 'text-green-600' :
                    entry.size > previousEntry.size ? 'text-red-600' :
                    'text-blue-600'
                  }`}>
                    {getChangeText(entry.size, previousEntry?.size)}
                  </span>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 mb-1">Notas:</p>
                  <p className="text-gray-600">{entry.notes || 'Sin notas'}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-teal-50 p-6 rounded-lg border border-blue-200">
        <h4 className="font-bold text-gray-900 mb-3">Resumen del Historial</h4>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Primera medición:</p>
            <p className="font-semibold text-gray-900">
              {patient.history[0].size} cm ({new Date(patient.history[0].date).toLocaleDateString('es-ES')})
            </p>
          </div>
          <div>
            <p className="text-gray-600">Última medición:</p>
            <p className="font-semibold text-gray-900">
              {patient.tumorSize} cm
            </p>
          </div>
          <div>
            <p className="text-gray-600">Total de estudios:</p>
            <p className="font-semibold text-gray-900">{patient.history.length}</p>
          </div>
          <div>
            <p className="text-gray-600">Último chequeo:</p>
            <p className="font-semibold text-gray-900">{patient.lastCheckup || 'N/A'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}