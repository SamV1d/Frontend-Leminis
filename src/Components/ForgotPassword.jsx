import { useState } from 'react';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import logo from '../assets/Leminis.jpeg';

export function ForgotPassword({ onBack }) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setSent(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-teal-50">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <img
            src={logo}
            alt="LEMINIS Logo"
            className="w-24 h-24 mb-4"
          />
          <h1 className="text-3xl font-bold text-gray-800">LEMINIS</h1>
          <p className="text-gray-600 mt-2">Recuperar Contraseña</p>
        </div>

        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-blue-50 px-4 py-3 rounded-lg text-sm text-blue-700">
              Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Correo Electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="xxxx@xxxx.com"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Mail size={20} />
              Enviar Enlace
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={onBack}
                className="text-sm text-blue-600 hover:underline flex items-center justify-center gap-1 mx-auto"
              >
                <ArrowLeft size={14} />
                Volver al inicio de sesión
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6 text-center">
            <div className="flex flex-col items-center gap-3">
              <CheckCircle className="text-green-500" size={56} />
              <h2 className="text-xl font-bold text-gray-800">¡Correo enviado!</h2>
              <p className="text-gray-600 text-sm">
                Enviamos un enlace de recuperación a <span className="font-semibold text-gray-800">{email}</span>. Revisa tu bandeja de entrada.
              </p>
            </div>

            <div className="bg-gray-50 px-4 py-3 rounded-lg text-sm text-gray-500">
              ¿No lo ves? Revisa tu carpeta de spam.
            </div>

            <button
              type="button"
              onClick={onBack}
              className="w-full border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowLeft size={20} />
              Volver al inicio de sesión
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
