import { useState } from 'react';
import { X, Calendar, Clock, FileText, ChevronLeft, ChevronRight } from 'lucide-react';

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const HOURS = ['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30'];

export function AppointmentModal({ patient, onClose, onCreateAppointment }) {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showTime, setShowTime] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (month, year) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const isPast = (day) => {
    const d = new Date(viewYear, viewMonth, day);
    d.setHours(0,0,0,0);
    const t = new Date(); t.setHours(0,0,0,0);
    return d < t;
  };

  const isSelected = (day) =>
    selectedDate &&
    selectedDate.getDate() === day &&
    selectedDate.getMonth() === viewMonth &&
    selectedDate.getFullYear() === viewYear;

  const formatDate = (date) =>
    date ? date.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!selectedDate || !selectedTime) return;

    if (!patient?.id_paciente) {
      setError('Paciente invalido para agendar cita');
      return;
    }

    setIsSaving(true);
    try {
      await onCreateAppointment({
        id_paciente: patient.id_paciente,
        fecha: selectedDate.toISOString().slice(0, 10),
        hora: `${selectedTime}:00`,
        notas: notes,
      });
      setConfirmed(true);
    } catch (err) {
      setError(err.message || 'No se pudo crear la cita');
    } finally {
      setIsSaving(false);
    }
  };

  const daysInMonth = getDaysInMonth(viewMonth, viewYear);
  const firstDay = getFirstDayOfMonth(viewMonth, viewYear);

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-white to-blue-50 overflow-y-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        <div className="bg-white rounded-2xl shadow-2xl w-full overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 rounded-t-2xl px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-white font-bold text-lg">Generar Cita</h2>
            <p className="text-blue-100 text-sm">{patient.name}</p>
          </div>
          <button onClick={onClose} className="text-white hover:text-blue-200 transition-colors">
            <X size={22} />
          </button>
        </div>

        {!confirmed ? (
          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-5">
            {/* Info paciente */}
            <div className="bg-blue-50 rounded-lg px-4 py-3 text-sm text-blue-700">
              <p><span className="font-semibold">Diagnóstico:</span> {patient.diagnosis}</p>
              <p><span className="font-semibold">Último chequeo:</span> {patient.lastCheckup}</p>
              <p><span className="font-semibold">Tamaño actual:</span> {patient.tumorSize} cm</p>
            </div>

            {/* Selector de Fecha */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Fecha de la Cita</label>
              <button
                type="button"
                onClick={() => { setShowCalendar(!showCalendar); setShowTime(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 border border-gray-300 rounded-lg hover:border-blue-500 transition-colors text-left"
              >
                <Calendar size={18} className="text-gray-400 flex-shrink-0" />
                <span className={selectedDate ? 'text-gray-900 capitalize' : 'text-gray-400'}>
                  {selectedDate ? formatDate(selectedDate) : 'Selecciona una fecha'}
                </span>
              </button>

              {showCalendar && (
                <div className="mt-2 border border-gray-200 rounded-xl shadow-lg p-4">
                  {/* Navegación mes */}
                  <div className="flex items-center justify-between mb-3">
                    <button type="button" onClick={handlePrevMonth} className="p-1 hover:bg-gray-100 rounded-full">
                      <ChevronLeft size={18} />
                    </button>
                    <span className="font-semibold text-gray-800">{MONTHS[viewMonth]} {viewYear}</span>
                    <button type="button" onClick={handleNextMonth} className="p-1 hover:bg-gray-100 rounded-full">
                      <ChevronRight size={18} />
                    </button>
                  </div>

                  {/* Días de la semana */}
                  <div className="grid grid-cols-7 mb-1">
                    {DAYS.map(d => (
                      <div key={d} className="text-center text-xs font-medium text-gray-500 py-1">{d}</div>
                    ))}
                  </div>

                  {/* Días del mes */}
                  <div className="grid grid-cols-7 gap-1">
                    {Array(firstDay).fill(null).map((_, i) => <div key={`empty-${i}`} />)}
                    {Array(daysInMonth).fill(null).map((_, i) => {
                      const day = i + 1;
                      const past = isPast(day);
                      const selected = isSelected(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          disabled={past}
                          onClick={() => {
                            setSelectedDate(new Date(viewYear, viewMonth, day));
                            setShowCalendar(false);
                          }}
                          className={`text-sm rounded-full w-8 h-8 mx-auto flex items-center justify-center transition-colors
                            ${past ? 'text-gray-300 cursor-not-allowed' : ''}
                            ${selected ? 'bg-blue-600 text-white font-bold' : ''}
                            ${!past && !selected ? 'hover:bg-blue-50 text-gray-800' : ''}
                          `}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Selector de Hora */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hora de la Cita</label>
              <button
                type="button"
                onClick={() => { setShowTime(!showTime); setShowCalendar(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 border border-gray-300 rounded-lg hover:border-blue-500 transition-colors text-left"
              >
                <Clock size={18} className="text-gray-400 flex-shrink-0" />
                <span className={selectedTime ? 'text-gray-900' : 'text-gray-400'}>
                  {selectedTime || 'Selecciona una hora'}
                </span>
              </button>

              {showTime && (
                <div className="mt-2 border border-gray-200 rounded-xl shadow-lg p-3">
                  <p className="text-xs font-medium text-gray-500 mb-2 px-1">Horarios disponibles</p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                    {HOURS.map(h => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => { setSelectedTime(h); setShowTime(false); }}
                        className={`text-sm py-2 rounded-lg transition-colors font-medium
                          ${selectedTime === h ? 'bg-blue-600 text-white' : 'bg-gray-50 hover:bg-blue-50 text-gray-700'}
                        `}
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Notas */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notas <span className="text-gray-400">(opcional)</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 text-gray-400" size={18} />
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Traer estudios previos, ayuno de 8 horas..."
                  rows={3}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold py-3 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!selectedDate || !selectedTime || isSaving}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors"
              >
                {isSaving ? 'Guardando cita...' : 'Confirmar Cita'}
              </button>
            </div>

            {error && <p className="text-red-600 text-sm font-medium">{error}</p>}
          </form>
        ) : (
          <div className="p-6 md:p-8 text-center space-y-4">
            <div className="flex flex-col items-center gap-3">
              <div className="bg-green-100 rounded-full p-4">
                <Calendar className="text-green-600" size={40} />
              </div>
              <h3 className="text-xl font-bold text-gray-800">¡Cita Confirmada!</h3>
              <p className="text-gray-600 text-sm">Se ha agendado la siguiente cita:</p>
            </div>
            <div className="bg-gray-50 rounded-lg px-4 py-4 text-sm text-left space-y-2">
              <p><span className="font-semibold text-gray-700">Paciente:</span> {patient.name}</p>
              <p className="capitalize"><span className="font-semibold text-gray-700">Fecha:</span> {formatDate(selectedDate)}</p>
              <p><span className="font-semibold text-gray-700">Hora:</span> {selectedTime}</p>
              {notes && <p><span className="font-semibold text-gray-700">Notas:</span> {notes}</p>}
            </div>
            <button
              onClick={onClose}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
            >
              Cerrar
            </button>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}