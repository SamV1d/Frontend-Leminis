
import { useEffect, useState } from 'react';
import { Login } from './Components/Login';
import { Register } from './Components/Register';
import { ForgotPassword } from './Components/ForgotPassword';
import { Navbar } from './Components/Navbar';
import { LandingPage } from './Components/LandingPage';
import { Dashboard } from './Components/Dashboard';
import { ContactPage } from './Components/ContactPage';
import { NewPatient } from './Components/NewPatient';
import {
  createCita,
  createPaciente,
  getCitas,
  getMyProfile,
  getPacientes,
  getReportesPaciente,
  loginDoctor,
  registerDoctor,
} from './Components/api';


function formatBackendPatient(p, ultimoReporte = null, history = []) {
  let grafica_b64 = null;
  let parametros_gompertz = null;
  let predicciones_mm3 = null;
  let volumen_mm3 = null;
  let lastCheckup = p.created_at?.slice(0, 10) || '';

  if (ultimoReporte) {
    grafica_b64 = ultimoReporte.grafica_b64 || null;
    volumen_mm3 = ultimoReporte.volumen_mm3 || null;
    lastCheckup = ultimoReporte.fecha_reporte?.slice(0, 10) || lastCheckup;

    if (ultimoReporte.resultados) {
      try {
        const datos = JSON.parse(ultimoReporte.resultados);
        parametros_gompertz = datos.parametros_gompertz || null;
        predicciones_mm3 = datos.predicciones_mm3 || null;
      } catch {}
    }
  }

  return {
    id: p.id_paciente,
    id_paciente: p.id_paciente,
    name: p.nombre,
    gender: p.genero,
    birthDate: p.fecha_nacimiento,
    notes: p.notas || '',
    diagnosis: p.notas || 'Sin diagnostico',
    lastCheckup,
    tumorSize: volumen_mm3 ? `${volumen_mm3.toFixed(1)} mm³` : '-',
    volumen_mm3,
    status: 'stable',
    // ✓ CAMBIO IMPORTANTE: Ahora usa el historial que recibe como parámetro
    history: history,
    images: [],
    grafica_b64,
    parametros_gompertz,
    predicciones_mm3,
  };
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const [authView, setAuthView] = useState('login');
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [doctor, setDoctor] = useState(null);
  const [citas, setCitas] = useState([]);

  useEffect(() => {
    const bootstrap = async () => {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) return;
      try {
        const me = await getMyProfile(storedToken);
        setToken(storedToken);
        setDoctor(me);
        setIsLoggedIn(true);
        await loadPatients(storedToken);
        const backendCitas = await getCitas(storedToken);
        setCitas(backendCitas);
      } catch {
        localStorage.removeItem('token');
      }
    };
    bootstrap();
  }, []);


  const loadPatients = async (activeToken) => {
    const backendPatients = await getPacientes(activeToken);

    const mapped = await Promise.all(
      backendPatients.map(async (p) => {
        try {
          // ✓ Traer TODOS los reportes (no solo el último)
          const reportes = await getReportesPaciente(activeToken, p.id_paciente);
          
          // ✓ Convertir reportes a formato history
          const history = (reportes || []).map((r) => ({
            date: r.fecha_reporte,
            size: r.volumen_mm3 || 0,
            notes: r.resultados ? (() => {
              try {
                const datos = JSON.parse(r.resultados);
                return datos.reporte_gemini || '';
              } catch {
                return '';
              }
            })() : '',
          }));
          
          // ✓ Pasar history como parámetro
          return formatBackendPatient(p, reportes[0] || null, history);
        } catch {
          return formatBackendPatient(p, null, []);
        }
      })
    );

    setPatients(mapped);
    setSelectedPatient((prev) => {
      if (!prev) return mapped[0] || null;
      return mapped.find((p) => p.id === prev.id) || mapped[0] || null;
    });
  };

  const handleLogin = async ({ email, password }) => {
    const data = await loginDoctor(email, password);
    const nextToken = data.access_token;
    localStorage.setItem('token', nextToken);
    setToken(nextToken);
    setDoctor(data.doctor);
    setIsLoggedIn(true);
    setCurrentPage('home');
    await loadPatients(nextToken);
    const backendCitas = await getCitas(nextToken);
    setCitas(backendCitas);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
    setDoctor(null);
    setPatients([]);
    setSelectedPatient(null);
    setCitas([]);
    setIsLoggedIn(false);
    setAuthView('login');
    setCurrentPage('home');
  };

  const handleRegister = async ({ name, email, password }) => {
    const data = await registerDoctor(name, email, password);
    const nextToken = data.access_token;
    localStorage.setItem('token', nextToken);
    setToken(nextToken);
    setDoctor(data.doctor);
    setIsLoggedIn(true);
    setCurrentPage('home');
    await loadPatients(nextToken);
    const backendCitas = await getCitas(nextToken);
    setCitas(backendCitas);
  };

  const addPatient = async (newPatient) => {
    const created = await createPaciente(token, newPatient);
    const mapped = formatBackendPatient(created, null, []);
    setPatients((prev) => [...prev, mapped]);
    setSelectedPatient(mapped);
  };

  const addAppointment = async ({ id_paciente, fecha, hora, notas }) => {
    const nueva = await createCita(token, { id_paciente, fecha, hora, notas });
    setCitas((prev) => [...prev, nueva]);
    return nueva;
  };


  const handleReporteCreado = (id_paciente, reporte) => {
    // Crear nuevo entry de historial
    const nuevoReporte = {
      date: reporte.fecha_reporte,
      size: reporte.volumen_mm3 || 0,
      notes: '',
    };

    setPatients((prev) =>
      prev.map((p) =>
        p.id_paciente === id_paciente
          ? {
              ...p,
              volumen_mm3: reporte.volumen_mm3,
              grafica_b64: reporte.grafica_b64,
              parametros_gompertz: reporte.parametros_gompertz,
              predicciones_mm3: reporte.predicciones_mm3,
              lastCheckup: reporte.fecha_reporte?.slice(0, 10) || p.lastCheckup,
              // ✓ Agregar nuevo reporte al inicio del historial
              history: [nuevoReporte, ...p.history],
            }
          : p
      )
    );

    setSelectedPatient((prev) =>
      prev?.id_paciente === id_paciente
        ? {
            ...prev,
            volumen_mm3: reporte.volumen_mm3,
            grafica_b64: reporte.grafica_b64,
            parametros_gompertz: reporte.parametros_gompertz,
            predicciones_mm3: reporte.predicciones_mm3,
            lastCheckup: reporte.fecha_reporte?.slice(0, 10) || prev.lastCheckup,
            // ✓ Agregar nuevo reporte al inicio del historial
            history: [nuevoReporte, ...prev.history],
          }
        : prev
    );
  };

  if (!isLoggedIn) {
    if (authView === 'register') return <Register onRegister={handleRegister} onBack={() => setAuthView('login')} />;
    if (authView === 'forgot') return <ForgotPassword onBack={() => setAuthView('login')} />;
    return (
      <Login
        onLogin={handleLogin}
        onGoToRegister={() => setAuthView('register')}
        onForgotPassword={() => setAuthView('forgot')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onLogout={handleLogout}
        showLogout={true}
      />

      {currentPage === 'home' && (
        <LandingPage
          onAccessSoftware={() => setCurrentPage('dashboard')}
          onAddPatientPage={() => setCurrentPage('new-patient')}
          citas={citas}
          pacientes={patients.map(p => ({ id_paciente: p.id_paciente, nombre: p.name }))}
        />
      )}
      {currentPage === 'dashboard' && (
        <Dashboard
          patients={patients}
          selectedPatient={selectedPatient}
          onSelectPatient={setSelectedPatient}
          onCreateAppointment={addAppointment}
          onReporteCreado={handleReporteCreado}
          doctor={doctor}
          token={token}
        />
      )}
      {currentPage === 'new-patient' && (
        <div className="p-6">
          <NewPatient onAddPatient={addPatient} setCurrentPage={setCurrentPage} />
        </div>
      )}
      {currentPage === 'contact' && <ContactPage />}
    </div>
  );
}

