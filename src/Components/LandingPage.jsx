import { Calendar, ArrowRight } from 'lucide-react';

export function LandingPage({ onAccessSoftware, onAddPatientPage, citas = [], pacientes = [] }) {

  const getNombrePaciente = (id_paciente) => {
    const p = pacientes.find(p => p.id_paciente === id_paciente);
    return p ? p.nombre : `Paciente #${id_paciente}`;
  };

  const citasOrdenadas = [...citas].sort((a, b) =>
    new Date(`${a.fecha}T${a.hora}`) - new Date(`${b.fecha}T${b.hora}`)
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-white to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        <div className="bg-white rounded-xl shadow-lg p-5 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <Calendar className="text-blue-600" size={24} />
            <h2 className="text-2xl font-bold text-gray-800">Próximas Citas</h2>
          </div>

          {citasOrdenadas.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">
              No hay citas registradas aún
            </p>
          ) : (
            <div className="space-y-3">
              {citasOrdenadas.map((cita) => (
                <div
                  key={cita.id_cita}
                  className="flex justify-between items-center p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <div>
                    <p className="font-semibold text-gray-800">
                      {getNombrePaciente(cita.id_paciente)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {cita.hora?.slice(0, 5)}
                      {cita.notas ? ` — ${cita.notas}` : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-blue-700">{cita.fecha}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 mt-4">
          <button
            onClick={onAccessSoftware}
            className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white font-bold py-3 px-6 rounded-lg text-base sm:text-lg flex items-center gap-3 transition-all transform hover:scale-105 shadow-lg"
          >
            Pacientes Activos
            <ArrowRight size={24} />
          </button>

          <button
            onClick={onAddPatientPage}
            className="bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700 text-white font-bold py-3 px-6 rounded-lg text-base sm:text-lg shadow-lg transition-all transform hover:scale-105"
          >
            Agregar Paciente
          </button>
        </div>
      </div>
    </div>
  );
}