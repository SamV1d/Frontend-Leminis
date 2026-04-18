import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function TumorChart({ patient }) {
  // Si el paciente tiene gráfica del backend, mostrarla directamente
  if (patient?.grafica_b64) {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Modelo de Gompertz — Evolución y Predicción</h3>
          <img
            src={`data:image/png;base64,${patient.grafica_b64}`}
            alt="Gráfica Gompertz"
            className="w-full rounded-lg"
          />
        </div>

        {patient.predicciones_mm3 && (
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-gray-700 font-semibold mb-3">Predicciones de crecimiento</p>
            <div className="grid grid-cols-4 gap-3 text-center">
              {[30, 60, 90, 180].map((d) => (
                <div key={d} className="bg-blue-50 rounded-lg p-3">
                  <p className="text-gray-500 text-xs mb-1">+{d} días</p>
                  <p className="font-bold text-blue-700 text-lg">
                    {patient.predicciones_mm3[`dia_${d}`]?.toFixed(0)}
                    <span className="text-xs font-normal text-gray-500 ml-1">mm³</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {patient.parametros_gompertz && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-gray-700 font-semibold mb-3">Parámetros del modelo</p>
            <div className="grid grid-cols-4 gap-3 text-center text-sm">
              <div className="bg-white rounded-lg p-3 border border-gray-100">
                <p className="text-gray-500 text-xs">K (cap. máx.)</p>
                <p className="font-bold text-gray-800">{patient.parametros_gompertz.K?.toFixed(0)} mm³</p>
              </div>
              <div className="bg-white rounded-lg p-3 border border-gray-100">
                <p className="text-gray-500 text-xs">r (tasa)</p>
                <p className="font-bold text-gray-800">{patient.parametros_gompertz.r}</p>
              </div>
              <div className="bg-white rounded-lg p-3 border border-gray-100">
                <p className="text-gray-500 text-xs">t₀ (inflexión)</p>
                <p className="font-bold text-gray-800">{patient.parametros_gompertz.t0?.toFixed(1)} días</p>
              </div>
              <div className="bg-white rounded-lg p-3 border border-gray-100">
                <p className="text-gray-500 text-xs">R²</p>
                <p className="font-bold text-gray-800">{patient.parametros_gompertz.r2}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Sin datos del backend — mostrar gráfica con history si existe
  if (!patient?.history || patient.history.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Sin datos de evolución</p>
        <p className="text-gray-400 text-sm mt-2">Sube un archivo DICOM para ver la gráfica del modelo de Gompertz</p>
      </div>
    );
  }

  const chartData = patient.history.map(entry => ({
    date: new Date(entry.date).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }),
    tamaño: entry.size,
  }));

  const maxSize = Math.max(...patient.history.map(h => h.size));
  const minSize = Math.min(...patient.history.map(h => h.size));
  const firstSize = patient.history[0].size;
  const currentSize = patient.tumorSize !== '-' ? patient.tumorSize : firstSize;
  const change = firstSize ? ((currentSize - firstSize) / firstSize * 100).toFixed(1) : '0';

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600 mb-1">Tamaño Inicial</p>
          <p className="text-2xl font-bold text-gray-900">{firstSize} cm</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600 mb-1">Tamaño Actual</p>
          <p className="text-2xl font-bold text-gray-900">{currentSize} cm</p>
        </div>
        <div className={`p-4 rounded-lg ${parseFloat(change) < 0 ? 'bg-green-50' : parseFloat(change) > 0 ? 'bg-red-50' : 'bg-gray-50'}`}>
          <p className="text-sm text-gray-600 mb-1">Cambio Total</p>
          <p className={`text-2xl font-bold ${parseFloat(change) < 0 ? 'text-green-700' : parseFloat(change) > 0 ? 'text-red-700' : 'text-gray-700'}`}>
            {parseFloat(change) > 0 ? '+' : ''}{change}%
          </p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Evolución del Tamaño del Tumor</h3>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorSize" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" style={{ fontSize: '12px' }} />
            <YAxis
              label={{ value: 'Tamaño (cm)', angle: -90, position: 'insideLeft' }}
              style={{ fontSize: '12px' }}
              domain={[Math.max(0, minSize - 0.5), maxSize + 0.5]}
            />
            <Tooltip
              contentStyle={{ backgroundColor: 'white', border: '1px solid #ccc', borderRadius: '8px' }}
              formatter={(value) => [`${value} cm`, 'Tamaño']}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="tamaño"
              stroke="#3b82f6"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorSize)"
              name="Tamaño del tumor (cm)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}