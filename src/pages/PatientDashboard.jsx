import { useState, useEffect } from "react";
import "../styles/PatientDashboard.css";

export default function PatientDashboard({ onLogout }) {
  const [appointments, setAppointments] = useState([]);
  const [appointmentHistory, setAppointmentHistory] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [activeTab, setActiveTab] = useState("schedule");
  const [availableTimeSlots] = useState([
    "08:00", "09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"
  ]);

  useEffect(() => {
    fetchSpecialties();
    fetchDoctors();
    fetchAppointments();
    fetchAppointmentHistory();
  }, []);

  useEffect(() => {
    // Filter doctors by selected specialty
    if (selectedSpecialty) {
      const filtered = doctors.filter(doctor => doctor.specialism === selectedSpecialty);
      setFilteredDoctors(filtered);
    } else {
      setFilteredDoctors(doctors);
    }
  }, [selectedSpecialty, doctors]);

  const fetchSpecialties = async () => {
    try {
      const response = await fetch("/doctors/specialties", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setSpecialties(data);
      }
    } catch (error) {
      console.error("Error fetching specialties:", error);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await fetch("/doctors/with-office", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setDoctors(data);
      }
    } catch (error) {
      console.error("Error fetching doctors:", error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await fetch("/appointment/patient", {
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

  const fetchAppointmentHistory = async () => {
    try {
      const response = await fetch("/appointment/history", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setAppointmentHistory(data);
      }
    } catch (error) {
      console.error("Error fetching appointment history:", error);
    }
  };

  const handleScheduleAppointment = async () => {
    if (!selectedDoctor || !appointmentDate || !timeSlot) {
      alert("Por favor seleccione un doctor, fecha y hora.");
      return;
    }

    // Check if the selected date and time is in the future
    const selectedDateTime = new Date(`${appointmentDate}T${timeSlot}`);
    const now = new Date();

    if (selectedDateTime <= now) {
      alert("Por favor seleccione una fecha y hora futura.");
      return;
    }

    try {
      const response = await fetch("/appointment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          doctorId: selectedDoctor,
          date: appointmentDate,
          timeSlot: timeSlot
        }),
      });

      if (response.ok) {
        fetchAppointments();
        setSelectedSpecialty("");
        setSelectedDoctor("");
        setAppointmentDate("");
        setTimeSlot("");
        alert("Cita agendada exitosamente.");
      } else {
        const error = await response.json();
        alert(error.message || "Error al agendar cita.");
      }
    } catch (error) {
      console.error("Error scheduling appointment:", error);
      alert("Error de conexión al agendar cita.");
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!confirm("¿Está seguro de que desea cancelar esta cita?")) {
      return;
    }

    try {
      const response = await fetch(`/appointment/${appointmentId}/cancel`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        fetchAppointments();
        alert("Cita cancelada exitosamente.");
      } else {
        const error = await response.json();
        alert(error.message || "Error al cancelar cita.");
      }
    } catch (error) {
      console.error("Error canceling appointment:", error);
      alert("Error de conexión al cancelar cita.");
    }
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
    <div className="patient-dashboard">
      <header className="patient-header">
        <h1>Panel de Paciente</h1>
        <button onClick={onLogout} className="logout-btn">Cerrar Sesión</button>
      </header>

      <nav className="patient-nav">
        <button
          className={activeTab === "schedule" ? "active" : ""}
          onClick={() => setActiveTab("schedule")}
        >
          Agendar Cita
        </button>
        <button
          className={activeTab === "appointments" ? "active" : ""}
          onClick={() => setActiveTab("appointments")}
        >
          Mis Citas
        </button>
        <button
          className={activeTab === "history" ? "active" : ""}
          onClick={() => setActiveTab("history")}
        >
          Historial Médico
        </button>
      </nav>

      <main className="dashboard-content">
        {activeTab === "schedule" && (
          <>
            {!selectedSpecialty ? (
              <section className="section">
                <div className="section-header">
                  <h2>Seleccione una Especialidad</h2>
                </div>
                <div className="specialties-list">
                  {specialties.map((spec, index) => (
                    <div
                      key={index}
                      className="specialty-card"
                      onClick={() => setSelectedSpecialty(spec)}
                    >
                      <h3>{spec}</h3>
                      <p>Haga clic para ver doctores disponibles</p>
                    </div>
                  ))}
                </div>
              </section>
            ) : !selectedDoctor ? (
              <section className="section">
                <div className="section-header">
                  <button
                    onClick={() => setSelectedSpecialty("")}
                    className="btn-cancel"
                  >
                    Volver a especialidades
                  </button>
                  <h2>Doctores en {selectedSpecialty}</h2>
                </div>

                <div className="doctors-list">
                  {filteredDoctors.length > 0 ? (
                    filteredDoctors.map((doctor) => (
                      <div key={doctor._id} className="doctor-card">
                        <h3>Dr. {doctor.first_name} {doctor.last_name}</h3>
                        <div className="doctor-info">
                          <p><strong>Especialidad:</strong> {doctor.specialism}</p>
                          <p><strong>Oficina:</strong> {doctor.office ? doctor.office.name : 'No asignada'}</p>
                          <p><strong>Piso:</strong> {doctor.office ? doctor.office.floor : 'N/A'}</p>
                        </div>
                        <button
                          onClick={() => setSelectedDoctor(doctor._id)}
                          className="btn-primary"
                        >
                          Agendar Cita
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="no-data">
                      <p>No hay doctores disponibles para esta especialidad.</p>
                      <button
                        onClick={() => setSelectedSpecialty("")}
                        className="btn-cancel"
                      >
                        Volver a especialidades
                      </button>
                    </div>
                  )}
                </div>
              </section>
            ) : (
              <section className="section">
                <div className="section-header">
                  <button
                    onClick={() => setSelectedDoctor("")}
                    className="btn-cancel"
                  >
                    Volver a doctores
                  </button>
                  <h2>Agendar Cita</h2>
                </div>

                <div className="appointment-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Fecha:</label>
                      <input
                        type="date"
                        value={appointmentDate}
                        onChange={(e) => setAppointmentDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Hora disponible:</label>
                      <select
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        required
                      >
                        <option value="">Seleccione una hora</option>
                        {availableTimeSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-actions">
                    <button onClick={handleScheduleAppointment} className="btn-primary">
                      Confirmar Cita
                    </button>
                    <button
                      onClick={() => {
                        setSelectedSpecialty("");
                        setSelectedDoctor("");
                        setAppointmentDate("");
                        setTimeSlot("");
                      }}
                      className="btn-cancel"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {activeTab === "appointments" && (
          <section className="section">
            <div className="section-header">
              <h2>Mis Citas</h2>
            </div>
            {appointments.length > 0 ? (
              <div className="appointments-list">
                {appointments.map((appt) => (
                  <div key={appt._id} className="appointment-card">
                    <div className="appointment-header">
                      <div 
                        className="appointment-status"
                        style={{ backgroundColor: getStatusColor(appt.status) }}
                      >
                        {getStatusText(appt.status)}
                      </div>
                    </div>
                    <div className="appointment-details">
                      <p><strong>Fecha y Hora:</strong> {new Date(appt.apointment_date).toLocaleString()}</p>
                      <p><strong>Doctor:</strong> {appt.doctor ? `Dr. ${appt.doctor.firstName} ${appt.doctor.lastName}` : 'N/A'}</p>
                      <p><strong>Especialidad:</strong> {appt.doctor ? appt.doctor.specialism : 'N/A'}</p>
                      <p><strong>Oficina:</strong> {appt.office ? appt.office.name : 'N/A'}</p>
                      <p><strong>Piso:</strong> {appt.office ? appt.office.floor : 'N/A'}</p>
                    </div>
                    {appt.status === 'scheduled' && (
                      <div className="appointment-actions">
                        <button
                          onClick={() => handleCancelAppointment(appt._id)}
                          className="btn-delete"
                        >
                          Cancelar Cita
                        </button>
                      </div>
                    )}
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

        {activeTab === "history" && (
          <section className="section">
            <div className="section-header">
              <h2>Historial Médico</h2>
            </div>
            {appointmentHistory.length > 0 ? (
              <div className="history-list">
                {appointmentHistory.map((appt) => (
                  <div key={appt._id} className="history-card">
                    <div className="history-header">
                      <div className="history-date">
                        {new Date(appt.apointment_date).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="history-details">
                      <h3>Dr. {appt.doctor ? `${appt.doctor.firstName} ${appt.doctor.lastName}` : 'N/A'}</h3>
                      <p><strong>Especialidad:</strong> {appt.doctor ? appt.doctor.specialism : 'N/A'}</p>
                      <p><strong>Oficina:</strong> {appt.office ? appt.office.name : 'N/A'}</p>
                      
                      {appt.diagnosis && (
                        <div className="diagnosis-section">
                          <h4>Diagnóstico</h4>
                          <p><strong>Clínico:</strong> {appt.diagnosis.clinical}</p>
                          <p><strong>Recomendaciones:</strong> {appt.diagnosis.recommendations}</p>
                        </div>
                      )}

                      {appt.medicines && appt.medicines.length > 0 && (
                        <div className="medicines-section">
                          <h4>Medicamentos Recetados</h4>
                          <ul>
                            {appt.medicines.map((medicine, index) => (
                              <li key={index}>
                                <strong>{medicine.name}</strong> - {medicine.dosage}
                                {medicine.note && <span> ({medicine.note})</span>}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-data">
                <p>No tienes historial médico disponible.</p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
