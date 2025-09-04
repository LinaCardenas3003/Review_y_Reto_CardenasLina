import { useState, useEffect } from "react";
import "../styles/DoctorDashboard.css";

export default function DoctorDashboard({ onLogout }) {
  const [appointments, setAppointments] = useState([]);
  const [medications, setMedications] = useState([]);
  const [activeTab, setActiveTab] = useState("appointments");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showDiagnosisForm, setShowDiagnosisForm] = useState(false);
  const [diagnosisForm, setDiagnosisForm] = useState({ clinical: '', recommendations: '' });
  const [medicinesForm, setMedicinesForm] = useState([{ medicationId: '', dosage: '', note: '' }]);
  const [diagnosisStep, setDiagnosisStep] = useState('diagnosis'); // 'diagnosis' o 'medicines'

  useEffect(() => {
    fetchAppointments();
    fetchMedications();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await fetch("/appointment/doctor", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      }
    } catch (error) {
      console.error("Error fetching appointments:", error);
    }
  };

  const fetchMedications = async () => {
    try {
      const response = await fetch("/medications", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setMedications(data);
      }
    } catch (error) {
      console.error("Error fetching medications:", error);
    }
  };

  const handleAddDiagnosis = async () => {
    if (!selectedAppointment || !diagnosisForm.clinical.trim()) {
      alert("Por favor complete el diagnóstico clínico.");
      return;
    }

    // Guardar el diagnóstico primero
    try {
      const response = await fetch(`/appointment/${selectedAppointment._id}/diagnosis`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(diagnosisForm),
      });

      if (response.ok) {
        // Pasar al siguiente paso: agregar medicamentos
        setDiagnosisStep('medicines');
      } else {
        const error = await response.json();
        alert(error.message || "Error al agregar diagnóstico.");
      }
    } catch (error) {
      console.error("Error adding diagnosis:", error);
      alert("Error de conexión al agregar diagnóstico.");
    }
  };

  const handleAddMedicines = async () => {
    if (!selectedAppointment) {
      alert("No hay cita seleccionada.");
      return;
    }

    // Validar que todos los medicamentos tengan los campos requeridos (si se agregaron)
    const validMedicines = medicinesForm.filter(med => med.medicationId && med.dosage);
    
    // Si no hay medicamentos válidos, continuar sin medicamentos
    if (validMedicines.length === 0 && medicinesForm.length > 0) {
      // Continuar sin medicamentos si hay campos vacíos
      // No mostrar alert, simplemente proceder
    }

    // Enriquecer los medicamentos con la información del medicamento seleccionado
    const enrichedMedicines = validMedicines.map(med => {
      const medication = medications.find(m => m._id === med.medicationId);
      return {
        code: medication.code,
        name: medication.name,
        dosage: med.dosage,
        note: med.note
      };
    });

    try {
      console.log("Enviando medicamentos:", enrichedMedicines);
      console.log("ID de cita:", selectedAppointment._id);
      
      const response = await fetch(`/appointment/${selectedAppointment._id}/medicines`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ medicines: enrichedMedicines }),
      });

      console.log("Respuesta del servidor:", response.status);

      if (response.ok) {
        // Cerrar el modal y limpiar todo
        setShowDiagnosisForm(false);
        setDiagnosisStep('diagnosis');
        setDiagnosisForm({ clinical: '', recommendations: '' });
        setMedicinesForm([{ medicationId: '', dosage: '', note: '' }]);
        setSelectedAppointment(null);
        fetchAppointments();
        alert("Diagnóstico y medicamentos agregados exitosamente.");
      } else {
        const error = await response.json();
        console.error("Error del servidor:", error);
        alert(error.message || "Error al agregar medicamentos.");
      }
    } catch (error) {
      console.error("Error adding medicines:", error);
      alert("Error de conexión al agregar medicamentos.");
    }
  };

  const addMedicineField = () => {
    setMedicinesForm([...medicinesForm, { medicationId: '', dosage: '', note: '' }]);
  };

  const removeMedicineField = (index) => {
    if (medicinesForm.length > 1) {
      setMedicinesForm(medicinesForm.filter((_, i) => i !== index));
    }
  };

  const updateMedicineField = (index, field, value) => {
    const updatedMedicines = [...medicinesForm];
    updatedMedicines[index][field] = value;
    setMedicinesForm(updatedMedicines);
  };

  const openDiagnosisModal = (appointment) => {
    setSelectedAppointment(appointment);
    setShowDiagnosisForm(true);
    setDiagnosisStep('diagnosis');
    setDiagnosisForm({ clinical: '', recommendations: '' });
    setMedicinesForm([{ medicationId: '', dosage: '', note: '' }]);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return '#28a745';
      case 'completed': return '#007bff';
      case 'cancelled': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'scheduled': return 'Programada';
      case 'completed': return 'Completada';
      case 'cancelled': return 'Cancelada';
      default: return 'Desconocido';
    }
  };

  return (
    <div className="doctor-dashboard">
      <header className="doctor-header">
        <h1>Panel de Doctor</h1>
        <button onClick={onLogout} className="logout-btn">Cerrar Sesión</button>
      </header>

      <nav className="doctor-nav">
        <button
          className={activeTab === "appointments" ? "active" : ""}
          onClick={() => setActiveTab("appointments")}
        >
          Mis Citas
        </button>
        <button
          className={activeTab === "medications" ? "active" : ""}
          onClick={() => setActiveTab("medications")}
        >
          Medicamentos
        </button>
      </nav>

      <main className="dashboard-content">
        {activeTab === "appointments" && (
          <section className="section">
            <div className="section-header">
              <h2>Mis Citas Programadas</h2>
            </div>
            {appointments.length > 0 ? (
              <div className="appointments-list">
                {appointments.map((appointment) => (
                  <div key={appointment._id} className="appointment-card">
                    <div className="appointment-header">
                      <div className="appointment-status" style={{ backgroundColor: getStatusColor(appointment.status) }}>
                        {getStatusText(appointment.status)}
                      </div>
                    </div>
                    <div className="appointment-details">
                      <h3>Información del Paciente</h3>
                      <p><strong>Nombre:</strong> {appointment.patient ? `${appointment.patient.firstName} ${appointment.patient.lastName}` : 'N/A'}</p>
                      <p><strong>Email:</strong> {appointment.patient ? appointment.patient.email : 'N/A'}</p>
                      <p><strong>Teléfono:</strong> {appointment.patient ? appointment.patient.phone : 'N/A'}</p>

                      <h4>Detalles de la Cita</h4>
                      <p><strong>Fecha y Hora:</strong> {new Date(appointment.apointment_date).toLocaleString()}</p>
                      <p><strong>Oficina:</strong> {appointment.office ? appointment.office.name : 'N/A'}</p>
                      <p><strong>Piso:</strong> {appointment.office ? appointment.office.floor : 'N/A'}</p>

                      {appointment.diagnosis && (
                        <div className="diagnosis-section">
                          <h4>Diagnóstico</h4>
                          <p><strong>Clínico:</strong> {appointment.diagnosis.clinical}</p>
                          <p><strong>Recomendaciones:</strong> {appointment.diagnosis.recommendations}</p>
                        </div>
                      )}

                      {appointment.medicines && appointment.medicines.length > 0 && (
                        <div className="medicines-section">
                          <h4>Medicamentos Recetados</h4>
                          <ul>
                            {appointment.medicines.map((medicine, index) => (
                              <li key={index}>
                                <strong>{medicine.name}</strong> - {medicine.dosage}
                                {medicine.note && <span> ({medicine.note})</span>}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="appointment-actions">
                      {appointment.status === 'scheduled' && (
                        <button
                          className="btn-primary"
                          onClick={() => openDiagnosisModal(appointment)}
                        >
                          Agregar Diagnóstico y Receta
                        </button>
                      )}
                      <button
                        className="btn-cancel"
                        onClick={() => setSelectedAppointment(appointment)}
                      >
                        Ver Detalles
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-data">
                <p>No tienes citas programadas.</p>
              </div>
            )}
          </section>
        )}

        {activeTab === "medications" && (
          <section className="section">
            <div className="section-header">
              <h2>Medicamentos Disponibles</h2>
            </div>

            {medications.length > 0 ? (
              <div className="medications-list">
                {medications.map((medication) => (
                  <div key={medication._id} className="medication-card">
                    <h3>{medication.name}</h3>
                    <p><strong>Código:</strong> {medication.code}</p>
                    <p><strong>Descripción:</strong> {medication.description}</p>
                    <p><strong>Estado:</strong> {medication.active ? 'Activo' : 'Inactivo'}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-data">
                <p>No hay medicamentos registrados.</p>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Modal integrado para diagnóstico y medicamentos */}
      {showDiagnosisForm && selectedAppointment && (
        <div className="modal-overlay" onClick={() => setShowDiagnosisForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Diagnóstico y Receta</h3>
              <button
                className="close-btn"
                onClick={() => setShowDiagnosisForm(false)}
              >
                ×
              </button>
            </div>

            <div className="modal-body">
              {/* Paso 1: Diagnóstico */}
              {diagnosisStep === 'diagnosis' && (
                <div className="diagnosis-step">
                  <h4>Paso 1: Diagnóstico</h4>
                  <div className="form-group">
                    <label>Diagnóstico Clínico:</label>
                    <textarea
                      value={diagnosisForm.clinical}
                      onChange={(e) => setDiagnosisForm({...diagnosisForm, clinical: e.target.value})}
                      placeholder="Describa el diagnóstico clínico..."
                      rows="4"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Recomendaciones:</label>
                    <textarea
                      value={diagnosisForm.recommendations}
                      onChange={(e) => setDiagnosisForm({...diagnosisForm, recommendations: e.target.value})}
                      placeholder="Agregue recomendaciones para el paciente..."
                      rows="4"
                    />
                  </div>

                  <div className="modal-actions">
                    <button className="btn-primary" onClick={handleAddDiagnosis}>
                      Continuar con Medicamentos
                    </button>
                    <button className="btn-cancel" onClick={() => setShowDiagnosisForm(false)}>
                      Cancelar
                    </button>
                  </div>
                </div>
              )}

              {/* Paso 2: Medicamentos */}
              {diagnosisStep === 'medicines' && (
                <div className="medicines-step">
                  <h4>Paso 2: Medicamentos (Opcional)</h4>
                  <p className="step-info">Diagnóstico guardado. Puede agregar medicamentos para la receta o continuar sin receta:</p>
                  
                  {medicinesForm.map((medicine, index) => (
                    <div key={index} className="medicine-form">
                      <h5>Medicamento {index + 1}</h5>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Medicamento:</label>
                          <select
                            value={medicine.medicationId}
                            onChange={(e) => updateMedicineField(index, 'medicationId', e.target.value)}
                          >
                            <option value="">Seleccione un medicamento</option>
                            {medications.map((med) => (
                              <option key={med._id} value={med._id}>
                                {med.name} - {med.code}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Dosificación:</label>
                          <input
                            type="text"
                            value={medicine.dosage}
                            onChange={(e) => updateMedicineField(index, 'dosage', e.target.value)}
                            placeholder="Ej: 1 tableta cada 8 horas"
                          />
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Nota:</label>
                          <input
                            type="text"
                            value={medicine.note}
                            onChange={(e) => updateMedicineField(index, 'note', e.target.value)}
                            placeholder="Nota adicional (opcional)"
                          />
                        </div>
                      </div>
                      {medicinesForm.length > 1 && (
                        <button
                          className="btn-delete"
                          onClick={() => removeMedicineField(index)}
                        >
                          Eliminar Medicamento
                        </button>
                      )}
                    </div>
                  ))}

                  <button className="btn-cancel" onClick={addMedicineField}>
                    Agregar Otro Medicamento
                  </button>

                  <div className="modal-actions">
                    <button className="btn-primary" onClick={handleAddMedicines}>
                      Finalizar Diagnóstico y Receta
                    </button>
                    <button className="btn-cancel" onClick={() => setDiagnosisStep('diagnosis')}>
                      Volver al Diagnóstico
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de detalles de cita */}
      {selectedAppointment && !showDiagnosisForm && (
        <div className="modal-overlay" onClick={() => setSelectedAppointment(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Detalles de la Cita</h3>
              <button
                className="close-btn"
                onClick={() => setSelectedAppointment(null)}
              >
                ×
              </button>
            </div>

            <div className="modal-body">
              <div className="patient-info">
                <h4>Información del Paciente</h4>
                <p><strong>Nombre:</strong> {selectedAppointment.patient ? `${selectedAppointment.patient.firstName} ${selectedAppointment.patient.lastName}` : 'N/A'}</p>
                <p><strong>Email:</strong> {selectedAppointment.patient ? selectedAppointment.patient.email : 'N/A'}</p>
                <p><strong>Teléfono:</strong> {selectedAppointment.patient ? selectedAppointment.patient.phone : 'N/A'}</p>
              </div>

              <div className="appointment-info">
                <h4>Detalles de la Cita</h4>
                <p><strong>Fecha y Hora:</strong> {new Date(selectedAppointment.apointment_date).toLocaleString()}</p>
                <p><strong>Oficina:</strong> {selectedAppointment.office ? selectedAppointment.office.name : 'N/A'}</p>
                <p><strong>Piso:</strong> {selectedAppointment.office ? selectedAppointment.office.floor : 'N/A'}</p>
                <p><strong>Estado:</strong> {getStatusText(selectedAppointment.status)}</p>
              </div>

              {selectedAppointment.diagnosis && (
                <div className="diagnosis-info">
                  <h4>Diagnóstico</h4>
                  <p><strong>Clínico:</strong> {selectedAppointment.diagnosis.clinical}</p>
                  <p><strong>Recomendaciones:</strong> {selectedAppointment.diagnosis.recommendations}</p>
                </div>
              )}

              {selectedAppointment.medicines && selectedAppointment.medicines.length > 0 && (
                <div className="medicines-info">
                  <h4>Medicamentos Recetados</h4>
                  <ul>
                    {selectedAppointment.medicines.map((medicine, index) => (
                      <li key={index}>
                        <strong>{medicine.name}</strong> - {medicine.dosage}
                        {medicine.note && <span> ({medicine.note})</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="modal-actions">
                <button className="btn-cancel" onClick={() => setSelectedAppointment(null)}>
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
