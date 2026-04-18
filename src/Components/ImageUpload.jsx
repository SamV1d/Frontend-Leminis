import { useState } from 'react';
import { Upload, X, Check, AlertCircle, Loader } from 'lucide-react';
import { API_BASE_URL } from './api';

export function ImageUpload({ patient, token, onReporteCreado }) {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const handleFileInput = (e) => {
    if (e.target.files?.[0]) setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file || !patient?.id_paciente) return;
    setIsUploading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(
        `${API_BASE_URL}/dicom/upload/${patient.id_paciente}`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || `Error ${response.status}`);

      setResult(data);

      // Notificar al padre para que actualice el paciente
      if (onReporteCreado) {
        onReporteCreado({
          volumen_mm3: data.volumen_mm3,
          parametros_gompertz: data.parametros_gompertz,
          predicciones_mm3: data.predicciones_mm3,
          grafica_b64: data.grafica_b64,
          fecha_reporte: data.fecha_reporte,
        });
      }
    } catch (err) {
      setError(err.message || 'No se pudo procesar el archivo');
    } finally {
      setIsUploading(false);
    }
  };

  const reset = () => { setFile(null); setResult(null); setError(''); };

  return (
    <div className="space-y-6">
      {result && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-3">
            <Check className="text-green-600 flex-shrink-0" size={24} />
            <p className="text-green-800 font-semibold text-lg">¡Análisis completado!</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="bg-white rounded-lg p-4 border border-green-100">
              <p className="text-gray-500 mb-1">Volumen tumoral medido</p>
              <p className="text-2xl font-bold text-gray-900">{result.volumen_mm3?.toFixed(1)} mm³</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-green-100">
              <p className="text-gray-500 mb-1">R² del ajuste Gompertz</p>
              <p className="text-2xl font-bold text-gray-900">{result.parametros_gompertz?.r2}</p>
            </div>
          </div>

          {result.predicciones_mm3 && (
            <div className="bg-white rounded-lg p-4 border border-green-100">
              <p className="text-gray-600 font-semibold mb-3">Predicciones de crecimiento</p>
              <div className="grid grid-cols-4 gap-2 text-center text-sm">
                {[30, 60, 90, 180].map((d) => (
                  <div key={d} className="bg-blue-50 rounded-lg p-2">
                    <p className="text-gray-500 text-xs">+{d} días</p>
                    <p className="font-bold text-blue-700">
                      {result.predicciones_mm3[`dia_${d}`]?.toFixed(0)} mm³
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.grafica_b64 && (
            <div className="bg-white rounded-lg p-3 border border-green-100">
              <p className="text-gray-600 font-semibold mb-2">Gráfica Gompertz</p>
              <img
                src={`data:image/png;base64,${result.grafica_b64}`}
                alt="Gráfica Gompertz"
                className="w-full rounded-lg"
              />
            </div>
          )}

          <button
            onClick={reset}
            className="w-full border border-green-400 text-green-700 hover:bg-green-100 font-semibold py-2 rounded-lg transition-colors"
          >
            Subir otro archivo
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {!result && (
        <>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
              isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:border-blue-400'
            }`}
          >
            <Upload className="mx-auto text-gray-400 mb-4" size={48} />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Arrastra tu archivo DICOM aquí</h3>
            <p className="text-gray-500 text-sm mb-4">Formato: .dcm</p>
            <input
              type="file"
              accept=".dcm,.dicom,application/dicom"
              onChange={handleFileInput}
              className="hidden"
              id="dicom-upload"
            />
            <label
              htmlFor="dicom-upload"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg cursor-pointer transition-colors"
            >
              Seleccionar archivo
            </label>
          </div>

          {file && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-gray-800 truncate">{file.name}</p>
                <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={reset} className="text-gray-400 hover:text-red-500 transition-colors">
                  <X size={18} />
                </button>
                <button
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-2 px-5 rounded-lg flex items-center gap-2 transition-colors"
                >
                  {isUploading ? <><Loader size={16} className="animate-spin" /> Procesando...</> : 'Analizar DICOM'}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
        <h4 className="font-bold text-blue-900 mb-2 text-sm">Instrucciones</h4>
        <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
          <li>Sube archivos en formato DICOM (.dcm)</li>
          <li>El sistema segmentará la imagen y extraerá el volumen tumoral</li>
          <li>Se aplicará el modelo de Gompertz para predecir el crecimiento</li>
          <li>La gráfica y predicciones se mostrarán automáticamente</li>
        </ul>
      </div>
    </div>
  );
}