import { useState } from 'react';

export function NewPatient({ onAddPatient, setCurrentPage }) {
  const [patient, setPatient] = useState({
    name: '',
    birthDate: '',
    gender: 'male',
    notes: '',
  });

  const [message, setMessage] = useState(''); // Estado para el mensaje de éxito
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPatient((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!patient.name.trim() || !patient.birthDate) return;

    const generoMap = {
      male: 'M',
      female: 'F',
      other: 'Otro',
    };

    setIsSaving(true);
    try {
      await onAddPatient({
        nombre: patient.name,
        genero: generoMap[patient.gender],
        fecha_nacimiento: patient.birthDate,
        notas: patient.notes || null,
      });

      setMessage('Paciente registrado');
      setTimeout(() => {
        setMessage('');
        setCurrentPage('dashboard');
      }, 1200);
    } catch (err) {
      setError(err.message || 'No se pudo registrar el paciente');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Registro de Paciente</h2>
      {message && <p className="text-green-600 font-semibold mb-4">{message}</p>} {/* Muestra el mensaje */}
      <form onSubmit={handleSubmit} className="space-y-4"> {/* Agrega esta etiqueta <form> */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Nombre</label>
          <input
            type="text"
            name="name"
            value={patient.name}
            onChange={handleChange}
            className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
            placeholder="Nombre del paciente"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Fecha de nacimiento</label>
          <input
            type="date"
            name="birthDate"
            value={patient.birthDate}
            onChange={handleChange}
            className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Género</label>
          <select
            name="gender"
            value={patient.gender}
            onChange={handleChange}
            className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="male">Masculino</option>
            <option value="female">Femenino</option>
            <option value="other">Otro</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Notas</label>
          <input
            type="text"
            name="notes"
            value={patient.notes}
            onChange={handleChange}
            className="mt-1 w-full rounded-lg border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
            placeholder="Comentarios adicionales"
          />
        </div>

        {error && <p className="text-red-600 font-semibold mb-2">{error}</p>}

        <button
          type="submit"
          disabled={isSaving}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-white font-semibold hover:bg-blue-700 transition"
        >
          {isSaving ? 'Guardando...' : 'Registrar paciente'}
        </button>
      </form> {/* Cierra la etiqueta </form> */}
    </div>
  );
}