import { FileText } from 'lucide-react';
import jsPDF from 'jspdf';

export function PDFReport({ patient }) {
  const generatePDF = async () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // ── Header azul ──
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, pageWidth, 45, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(26);
    doc.setFont(undefined, 'bold');
    doc.text('LEMINIS', 20, 20);
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text('Sistema de Seguimiento Tumoral — Reporte Clínico', 20, 30);
    doc.text(`Generado: ${new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}`, 20, 39);

    // ── Datos del paciente ──
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Información del Paciente', 20, 60);

    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(0.5);
    doc.line(20, 63, pageWidth - 20, 63);

    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(50, 50, 50);
    doc.text(`Nombre:`, 20, 73);
    doc.setFont(undefined, 'bold');
    doc.text(`${patient.name}`, 55, 73);

    doc.setFont(undefined, 'normal');
    doc.text(`Diagnóstico:`, 20, 81);
    doc.setFont(undefined, 'bold');
    doc.text(`${patient.diagnosis || 'Sin diagnóstico'}`, 55, 81);

    doc.setFont(undefined, 'normal');
    doc.text(`Último chequeo:`, 20, 89);
    doc.setFont(undefined, 'bold');
    doc.text(`${patient.lastCheckup || 'N/A'}`, 55, 89);

    doc.setFont(undefined, 'normal');
    doc.text(`Estado:`, 20, 97);
    doc.setFont(undefined, 'bold');
    const estadoTexto = patient.status === 'shrinking' ? 'Decreciendo' : patient.status === 'stable' ? 'Estable' : 'Creciendo';
    doc.text(estadoTexto, 55, 97);

    // ── Datos del modelo si existen ──
    if (patient.volumen_mm3 || patient.parametros_gompertz) {
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text('Resultados del Modelo de Gompertz', 20, 115);
      doc.setDrawColor(37, 99, 235);
      doc.line(20, 118, pageWidth - 20, 118);

      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(50, 50, 50);

      let y = 128;

      if (patient.volumen_mm3) {
        doc.text(`Volumen tumoral medido:`, 20, y);
        doc.setFont(undefined, 'bold');
        doc.text(`${patient.volumen_mm3.toFixed(2)} mm³`, 80, y);
        doc.setFont(undefined, 'normal');
        y += 9;
      }

      if (patient.parametros_gompertz) {
        const p = patient.parametros_gompertz;
        doc.text(`Capacidad máxima (K):`, 20, y);
        doc.setFont(undefined, 'bold');
        doc.text(`${p.K?.toFixed(2)} mm³`, 80, y);
        doc.setFont(undefined, 'normal');
        y += 9;

        doc.text(`Tasa de crecimiento (r):`, 20, y);
        doc.setFont(undefined, 'bold');
        doc.text(`${p.r}`, 80, y);
        doc.setFont(undefined, 'normal');
        y += 9;

        doc.text(`Punto de inflexión (t₀):`, 20, y);
        doc.setFont(undefined, 'bold');
        doc.text(`${p.t0?.toFixed(2)} días`, 80, y);
        doc.setFont(undefined, 'normal');
        y += 9;

        doc.text(`Bondad de ajuste (R²):`, 20, y);
        doc.setFont(undefined, 'bold');
        doc.text(`${p.r2}`, 80, y);
        doc.setFont(undefined, 'normal');
        y += 9;
      }

      // ── Predicciones ──
      if (patient.predicciones_mm3) {
        y += 6;
        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text('Predicciones de Crecimiento Tumoral', 20, y);
        doc.setDrawColor(37, 99, 235);
        doc.line(20, y + 3, pageWidth - 20, y + 3);
        y += 13;

        doc.setFontSize(11);
        doc.setFont(undefined, 'normal');
        doc.setTextColor(50, 50, 50);

        const pred = patient.predicciones_mm3;
        const dias = [30, 60, 90, 180];
        dias.forEach((d) => {
          const val = pred[`dia_${d}`];
          if (val !== undefined) {
            doc.text(`Predicción a +${d} días:`, 20, y);
            doc.setFont(undefined, 'bold');
            doc.text(`${val.toFixed(2)} mm³`, 80, y);
            doc.setFont(undefined, 'normal');
            y += 9;
          }
        });

        // Interpretación
        y += 6;
        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text('Interpretación Clínica', 20, y);
        doc.setDrawColor(37, 99, 235);
        doc.line(20, y + 3, pageWidth - 20, y + 3);
        y += 13;

        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        doc.setTextColor(60, 60, 60);

        const vol180 = pred['dia_180'];
        const volActual = patient.volumen_mm3;
        let interpretacion = '';

        if (vol180 && volActual) {
          const cambio = ((vol180 - volActual) / volActual * 100).toFixed(1);
          if (parseFloat(cambio) > 20) {
            interpretacion = `El modelo de Gompertz predice un crecimiento tumoral del ${cambio}% en los próximos 180 días, alcanzando ${vol180.toFixed(1)} mm³. Se recomienda evaluación clínica inmediata y ajuste del plan de tratamiento.`;
          } else if (parseFloat(cambio) > 0) {
            interpretacion = `El modelo predice un crecimiento moderado del ${cambio}% en 180 días. El tumor muestra tendencia al alza pero dentro de rangos controlables. Se recomienda monitoreo frecuente.`;
          } else {
            interpretacion = `El modelo predice estabilidad o reducción tumoral en los próximos 180 días. El tratamiento actual muestra efectividad. Continuar con el plan establecido y monitoreo periódico.`;
          }
        } else {
          interpretacion = 'Los parámetros del modelo de Gompertz indican la trayectoria esperada del crecimiento tumoral. Se recomienda seguimiento periódico con estudios de imagen para validar las predicciones del modelo.';
        }

        const splitInterpretacion = doc.splitTextToSize(interpretacion, pageWidth - 40);
        doc.text(splitInterpretacion, 20, y);
        y += splitInterpretacion.length * 6 + 10;

        // Nota al pie del análisis
        doc.setFontSize(9);
        doc.setTextColor(120, 120, 120);
        const nota = 'NOTA: Este reporte es generado automáticamente por el modelo matemático de Gompertz. Las predicciones son estimaciones estadísticas y no sustituyen el criterio clínico del médico tratante.';
        const splitNota = doc.splitTextToSize(nota, pageWidth - 40);
        if (y + splitNota.length * 5 > pageHeight - 20) {
          doc.addPage();
          y = 20;
        }
        doc.text(splitNota, 20, y);
      }

      // ── Gráfica base64 ──
      if (patient.grafica_b64) {
        doc.addPage();
        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text('Gráfica del Modelo de Gompertz', 20, 20);
        doc.setDrawColor(37, 99, 235);
        doc.line(20, 23, pageWidth - 20, 23);

        try {
          doc.addImage(
            `data:image/png;base64,${patient.grafica_b64}`,
            'PNG',
            15, 30,
            pageWidth - 30, 100
          );
        } catch (e) {
          doc.setFontSize(10);
          doc.setTextColor(150, 150, 150);
          doc.text('No se pudo cargar la gráfica.', 20, 40);
        }
      }

    } else {
      // Sin datos del modelo
      doc.setFontSize(11);
      doc.setTextColor(120, 120, 120);
      doc.text('No se han procesado estudios DICOM para este paciente.', 20, 115);
      doc.text('Suba un archivo DICOM para generar el análisis completo.', 20, 124);
    }

    // ── Footer en todas las páginas ──
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFillColor(37, 99, 235);
      doc.rect(0, pageHeight - 12, pageWidth, 12, 'F');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text(
        `LEMINIS — Documento Confidencial | Página ${i} de ${pageCount}`,
        pageWidth / 2,
        pageHeight - 4,
        { align: 'center' }
      );
    }

    doc.save(`Reporte_LEMINIS_${patient.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <button
      onClick={generatePDF}
      className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
    >
      <FileText size={20} />
      Generar Reporte PDF
    </button>
  );
}