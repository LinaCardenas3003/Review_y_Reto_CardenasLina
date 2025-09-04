// src/pages/AdminDashboard.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AdminDashboard.css";

export default function AdminDashboard() {
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [offices, setOffices] = useState([]);
  const [medications, setMedications] = useState([]);
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showOfficeForm, setShowOfficeForm] = useState(false);
  const [showMedicationForm, setShowMedicationForm] = useState(false);
  const [doctorsExpanded, setDoctorsExpanded] = useState(false);
  const [patientsExpanded, setPatientsExpanded] = useState(false);
  const [officesExpanded, setOfficesExpanded] = useState(false);
  const [medicationsExpanded, setMedicationsExpanded] = useState(false);
  const [newDoctor, setNewDoctor] = useState({
    code: "",
    specialism: "",
    start_date: new Date().toISOString().split('T')[0],
    identification: "",
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    blood_type: "",
    address: "",
    active: true,
    office_code: "",
    password: "",
    confirmPassword: ""
  });
  const [newPatient, setNewPatient] = useState({
    identification: "",
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    blood_type: "",
    address: "",
    password: "",
    confirmPassword: ""
  });
  const [newOffice, setNewOffice] = useState({
    code: "",
    name: "",
    floor: "",
    active: true
  });
  const [newMedication, setNewMedication] = useState({
    code: "",
    name: "",
    description: "",
    active: true
  });
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [editingPatient, setEditingPatient] = useState(null);
  const [editingOffice, setEditingOffice] = useState(null);
  const [editingMedication, setEditingMedication] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar si el usuario está autenticado como admin
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'administrator') {
      navigate('/');
      return;
    }
    fetchUsers();
  }, [navigate]);

  const fetchUsers = async () => {
    try {
      const [doctorsRes, patientsRes] = await Promise.all([
        fetch('/user/role/doctor', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }),
        fetch('/user/role/patient', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        })
      ]);

      const doctorsData = await doctorsRes.json();
      const patientsData = await patientsRes.json();

      // Transform doctor data to match expected format
      const transformedDoctors = doctorsData.map(doctor => ({
        _id: doctor._id,
        userId: doctor._id, // Since doctors are now stored in users collection
        first_name: doctor.person?.firstName || '',
        last_name: doctor.person?.lastName || '',
        email: doctor.person?.email || '',
        phone_number: doctor.person?.phoneNumber || '',
        blood_type: doctor.person?.bloodType || '',
        address: doctor.person?.address || '',
        identification: doctor.person?.identification || '',
        code: doctor.doctorData?.code || '',
        specialism: doctor.doctorData?.specialism || '',
        start_date: doctor.doctorData?.startDate ? doctor.doctorData.startDate : '',
        active: doctor.doctorData?.active ?? true,
        office_code: doctor.doctorData?.office_code || '',
        createdAt: doctor.createdAt
      }));

      // Transform patient data to match expected format
      const transformedPatients = patientsData.map(patient => ({
        _id: patient._id,
        userId: patient._id, // Since patients are stored in users collection
        first_name: patient.person?.firstName || '',
        last_name: patient.person?.lastName || '',
        email: patient.person?.email || '',
        phone_number: patient.person?.phoneNumber || '',
        blood_type: patient.person?.bloodType || '',
        address: patient.person?.address || '',
        identification: patient.person?.identification || '',
        createdAt: patient.createdAt
      }));

      setDoctors(transformedDoctors);
      setPatients(transformedPatients);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchMedications = async () => {
    try {
      const response = await fetch('/medications/admin/all', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      const medicationsData = await response.json();
      setMedications(medicationsData);
    } catch (error) {
      console.error('Error fetching medications:', error);
    }
  };

  const fetchOffices = async () => {
    try {
      const response = await fetch('/offices', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      const officesData = await response.json();
      setOffices(officesData);
    } catch (error) {
      console.error('Error fetching offices:', error);
    }
  };

  useEffect(() => {
    fetchOffices();
    fetchMedications();
  }, []);

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    if (newDoctor.password !== newDoctor.confirmPassword) {
      alert('Las contraseñas no coinciden');
      return;
    }
    try {
      // Register the doctor in the users collection (which handles both user and doctor data)
      const userResponse = await fetch('/user/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          password: newDoctor.password,
          role: 'doctor',
          person: {
            identification: newDoctor.identification,
            firstName: newDoctor.first_name,
            lastName: newDoctor.last_name,
            email: newDoctor.email,
            phoneNumber: newDoctor.phone_number,
            bloodType: newDoctor.blood_type,
            address: newDoctor.address
          },
          doctorData: {
            code: newDoctor.code,
            specialism: newDoctor.specialism,
            startDate: newDoctor.start_date,
            active: newDoctor.active,
            office_code: newDoctor.office_code
          }
        })
      });

      if (userResponse.ok) {
        alert('Doctor creado exitosamente');
        setShowDoctorForm(false);
        setNewDoctor({
          code: "",
          specialism: "",
          start_date: new Date().toISOString().split('T')[0],
          identification: "",
          first_name: "",
          last_name: "",
          email: "",
          phone_number: "",
          blood_type: "",
          address: "",
          active: true,
          office_code: "",
          password: "",
          confirmPassword: ""
        });
        fetchUsers();
      } else {
        const error = await userResponse.json();
        alert(error.message || 'Error al crear doctor');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión al crear doctor');
    }
  };

  const handleCreatePatient = async (e) => {
    e.preventDefault();
    if (newPatient.password !== newPatient.confirmPassword) {
      alert('Las contraseñas no coinciden');
      return;
    }
    try {
      // Register the patient in the users collection (which handles both user and patient data)
      const userResponse = await fetch('/user/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          password: newPatient.password,
          role: 'patient',
          person: {
            identification: newPatient.identification,
            firstName: newPatient.first_name,
            lastName: newPatient.last_name,
            email: newPatient.email,
            phoneNumber: newPatient.phone_number,
            bloodType: newPatient.blood_type,
            address: newPatient.address
          }
        })
      });

      if (userResponse.ok) {
        alert('Paciente creado exitosamente');
        setShowPatientForm(false);
        setNewPatient({
          identification: "",
          first_name: "",
          last_name: "",
          email: "",
          phone_number: "",
          blood_type: "",
          address: "",
          password: "",
          confirmPassword: ""
        });
        fetchUsers();
      } else {
        const error = await userResponse.json();
        alert(error.message || 'Error al crear paciente');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión al crear paciente');
    }
  };

  const handleEditDoctor = async (e) => {
    e.preventDefault();
    if (editingDoctor.password !== editingDoctor.confirmPassword) {
      alert('Las contraseñas no coinciden');
      return;
    }
    try {
      // Use userId for updating user information, _id for updating doctor record
      const userId = editingDoctor.userId || editingDoctor._id;

      const response = await fetch(`/user/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(editingDoctor)
      });

      if (response.ok) {
        alert('Doctor actualizado exitosamente');
        setEditingDoctor(null);
        fetchUsers();
      } else {
        const error = await response.json();
        alert(error.message || 'Error al actualizar doctor');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleEditPatient = async (e) => {
    e.preventDefault();
    if (editingPatient.password !== editingPatient.confirmPassword) {
      alert('Las contraseñas no coinciden');
      return;
    }
    try {
      const response = await fetch(`/user/${editingPatient._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(editingPatient)
      });

      if (response.ok) {
        alert('Paciente actualizado exitosamente');
        setEditingPatient(null);
        fetchUsers();
      } else {
        const error = await response.json();
        alert(error.message || 'Error al actualizar paciente');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleDeleteDoctor = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este doctor?')) {
      try {
        const response = await fetch(`/user/${id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });

        if (response.ok) {
          alert('Doctor eliminado exitosamente');
          fetchUsers();
        } else {
          const error = await response.json();
          alert(error.message || 'Error al eliminar doctor');
        }
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const handleDeletePatient = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este paciente?')) {
      try {
        const response = await fetch(`/user/${id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });

        if (response.ok) {
          alert('Paciente eliminado exitosamente');
          fetchUsers();
        } else {
          const error = await response.json();
          alert(error.message || 'Error al eliminar paciente');
        }
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const handleCreateOffice = async (e) => {
    e.preventDefault();
    console.log('Creating office with data:', newOffice);

    // Validate required fields
    if (!newOffice.code || !newOffice.name || newOffice.floor === "") {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    // Convert floor to number
    const officeData = {
      ...newOffice,
      floor: Number(newOffice.floor)
    };

    try {
      const token = localStorage.getItem('token');
      console.log('Authorization token present:', !!token);

      const response = await fetch('/offices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(officeData)
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (response.ok) {
        alert('Oficina creada exitosamente');
        setShowOfficeForm(false);
        setNewOffice({
          code: "",
          name: "",
          floor: "",
          active: true
        });
        fetchOffices();
      } else {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        let errorMessage = 'Error al crear oficina';
        try {
          const error = JSON.parse(errorText);
          errorMessage = error.message || errorMessage;
        } catch (parseError) {
          console.error('Error parsing error response:', parseError);
          errorMessage = errorText || errorMessage;
        }
        alert(errorMessage);
      }
    } catch (error) {
      console.error('Network error:', error);
      alert('Error de conexión al crear oficina');
    }
  };

  const handleEditOffice = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (!editingOffice.code || !editingOffice.name || editingOffice.floor === "") {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    // Convert floor to number
    const officeData = {
      ...editingOffice,
      floor: Number(editingOffice.floor)
    };

    try {
      const response = await fetch(`/offices/${editingOffice._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(officeData)
      });

      if (response.ok) {
        alert('Oficina actualizada exitosamente');
        setEditingOffice(null);
        fetchOffices();
      } else {
        const error = await response.json();
        alert(error.message || 'Error al actualizar oficina');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleDeleteOffice = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta oficina?')) {
      try {
        const response = await fetch(`/offices/${id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });

        if (response.ok) {
          alert('Oficina eliminada exitosamente');
          fetchOffices();
        } else {
          const error = await response.json();
          alert(error.message || 'Error al eliminar oficina');
        }
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const handleCreateMedication = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (!newMedication.code || !newMedication.name) {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    try {
      const response = await fetch('/medications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newMedication)
      });

      if (response.ok) {
        alert('Medicamento creado exitosamente');
        setShowMedicationForm(false);
        setNewMedication({
          code: "",
          name: "",
          description: "",
          active: true
        });
        fetchMedications();
      } else {
        const error = await response.json();
        alert(error.message || 'Error al crear medicamento');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión al crear medicamento');
    }
  };

  const handleEditMedication = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (!editingMedication.code || !editingMedication.name) {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    try {
      const response = await fetch(`/medications/${editingMedication._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(editingMedication)
      });

      if (response.ok) {
        alert('Medicamento actualizado exitosamente');
        setEditingMedication(null);
        fetchMedications();
      } else {
        const error = await response.json();
        alert(error.message || 'Error al actualizar medicamento');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleDeleteMedication = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este medicamento?')) {
      try {
        const response = await fetch(`/medications/${id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });

        if (response.ok) {
          alert('Medicamento eliminado exitosamente');
          fetchMedications();
        } else {
          const error = await response.json();
          alert(error.message || 'Error al eliminar medicamento');
        }
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h1>Panel de Administración</h1>
        <button onClick={handleLogout} className="logout-btn">Cerrar Sesión</button>
      </header>

      <div className="dashboard-content">
        <div className="section">
          <div className="section-header">
            <h2>Gestión de Doctores</h2>
            <button onClick={() => setShowDoctorForm(!showDoctorForm)} className="btn-primary">
              {showDoctorForm ? 'Cancelar' : 'Nuevo Doctor'}
            </button>
          </div>

          {showDoctorForm && (
            <form onSubmit={handleCreateDoctor} className="user-form">
              <h3>Crear Nuevo Doctor</h3>
              <div className="form-row">
                <input
                  type="password"
                  placeholder="Contraseña"
                  value={newDoctor.password}
                  onChange={(e) => setNewDoctor({...newDoctor, password: e.target.value})}
                  required
                />
                <input
                  type="password"
                  placeholder="Confirmar Contraseña"
                  value={newDoctor.confirmPassword}
                  onChange={(e) => setNewDoctor({...newDoctor, confirmPassword: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Codigo"
                  value={newDoctor.code}
                  onChange={(e) => setNewDoctor({...newDoctor, code: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Especialidad"
                  value={newDoctor.specialism}
                  onChange={(e) => setNewDoctor({...newDoctor, specialism: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="date"
                  placeholder="Fecha de inicio"
                  value={newDoctor.start_date}
                  onChange={(e) => setNewDoctor({...newDoctor, start_date: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Identificación"
                  value={newDoctor.identification}
                  onChange={(e) => setNewDoctor({...newDoctor, identification: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Apellidos"
                  value={newDoctor.last_name}
                  onChange={(e) => setNewDoctor({...newDoctor, last_name: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Nombres"
                  value={newDoctor.first_name}
                  onChange={(e) => setNewDoctor({...newDoctor, first_name: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="email"
                  placeholder="Correo"
                  value={newDoctor.email}
                  onChange={(e) => setNewDoctor({...newDoctor, email: e.target.value})}
                  required
                />
                <input
                  type="tel"
                  placeholder="Numero Celular"
                  value={newDoctor.phone_number}
                  onChange={(e) => setNewDoctor({...newDoctor, phone_number: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Tipo de Sangre"
                  value={newDoctor.blood_type}
                  onChange={(e) => setNewDoctor({...newDoctor, blood_type: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Dirección"
                  value={newDoctor.address}
                  onChange={(e) => setNewDoctor({...newDoctor, address: e.target.value})}
                />
              </div>
              <div className="form-row">
                <label>
                  <input
                    type="checkbox"
                    checked={newDoctor.active}
                    onChange={(e) => setNewDoctor({...newDoctor, active: e.target.checked})}
                  />
                  Activo
                </label>
              </div>
              <div className="form-row">
                <label>Oficina</label>
                <select
                  value={newDoctor.office_code}
                  onChange={(e) => setNewDoctor({...newDoctor, office_code: e.target.value})}
                  required
                >
                  <option value="">Seleccione una oficina</option>
                  {offices.map((office) => (
                    <option key={office._id} value={office.code}>
                      {office.name} - Piso {office.floor}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-submit">Crear Doctor</button>
            </form>
          )}

          {editingDoctor && (
            <form onSubmit={handleEditDoctor} className="user-form">
              <h3>Editar Doctor</h3>
              <div className="form-row">
                <input
                  type="password"
                  placeholder="Contraseña"
                  value={editingDoctor.password}
                  onChange={(e) => setEditingDoctor({...editingDoctor, password: e.target.value})}
                />
                <input
                  type="password"
                  placeholder="Confirmar Contraseña"
                  value={editingDoctor.confirmPassword}
                  onChange={(e) => setEditingDoctor({...editingDoctor, confirmPassword: e.target.value})}
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Codigo"
                  value={editingDoctor.code}
                  onChange={(e) => setEditingDoctor({...editingDoctor, code: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Especialidad"
                  value={editingDoctor.specialism}
                  onChange={(e) => setEditingDoctor({...editingDoctor, specialism: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="date"
                  placeholder="Fecha de inicio"
                  value={editingDoctor.start_date ? editingDoctor.start_date : ''}
                  onChange={(e) => setEditingDoctor({...editingDoctor, start_date: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Identificación"
                  value={editingDoctor.identification}
                  onChange={(e) => setEditingDoctor({...editingDoctor, identification: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Apellidos"
                  value={editingDoctor.last_name}
                  onChange={(e) => setEditingDoctor({...editingDoctor, last_name: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Nombres"
                  value={editingDoctor.first_name}
                  onChange={(e) => setEditingDoctor({...editingDoctor, first_name: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="email"
                  placeholder="Correo"
                  value={editingDoctor.email}
                  onChange={(e) => setEditingDoctor({...editingDoctor, email: e.target.value})}
                  required
                />
                <input
                  type="tel"
                  placeholder="Numero Celular"
                  value={editingDoctor.phone_number}
                  onChange={(e) => setEditingDoctor({...editingDoctor, phone_number: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Tipo de Sangre"
                  value={editingDoctor.blood_type}
                  onChange={(e) => setEditingDoctor({...editingDoctor, blood_type: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Dirección"
                  value={editingDoctor.address}
                  onChange={(e) => setEditingDoctor({...editingDoctor, address: e.target.value})}
                />
              </div>
              <div className="form-row">
                <label>
                  <input
                    type="checkbox"
                    checked={editingDoctor.active}
                    onChange={(e) => setEditingDoctor({...editingDoctor, active: e.target.checked})}
                  />
                  Activo
                </label>
              </div>
              <div className="form-row">
                <label>Oficina</label>
                <select
                  value={editingDoctor.office_code}
                  onChange={(e) => setEditingDoctor({...editingDoctor, office_code: e.target.value})}
                  required
                >
                  <option value="">Seleccione una oficina</option>
                  {offices.map((office) => (
                    <option key={office._id} value={office.code}>
                      {office.name} - Piso {office.floor}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-submit">Actualizar Doctor</button>
              <button type="button" onClick={() => setEditingDoctor(null)} className="btn-cancel">Cancelar</button>
            </form>
          )}

          <div className="users-list">
            <div className="list-header" onClick={() => setDoctorsExpanded(!doctorsExpanded)}>
              <h3>Doctores Registrados ({doctors.length})</h3>
              <span className={`arrow ${doctorsExpanded ? 'expanded' : ''}`}>▼</span>
            </div>
            {doctorsExpanded && (
              <table>
                <thead>
                  <tr>
                    <th>Nombres</th>
                    <th>Apellidos</th>
                    <th>Especialidad</th>
                    <th>Número</th>
                    <th>Correo</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map(doctor => (
                    <tr key={doctor._id}>
                      <td>{doctor.first_name}</td>
                      <td>{doctor.last_name}</td>
                      <td>{doctor.specialism}</td>
                      <td>{doctor.phone_number}</td>
                      <td>{doctor.email}</td>
                      <td>{doctor.active ? 'Activo' : 'Inactivo'}</td>
                      <td>
                        <button
                          onClick={() => setEditingDoctor(doctor)}
                          className="btn-edit"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteDoctor(doctor._id)}
                          className="btn-delete"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="section">
          <div className="section-header">
            <h2>Gestión de Pacientes</h2>
            <button onClick={() => setShowPatientForm(!showPatientForm)} className="btn-primary">
              {showPatientForm ? 'Cancelar' : 'Nuevo Paciente'}
            </button>
          </div>

          {showPatientForm && (
            <form onSubmit={handleCreatePatient} className="user-form">
              <h3>Crear Nuevo Paciente</h3>
              <div className="form-row">
                <input
                  type="password"
                  placeholder="Contraseña"
                  value={newPatient.password}
                  onChange={(e) => setNewPatient({...newPatient, password: e.target.value})}
                  required
                />
                <input
                  type="password"
                  placeholder="Confirmar Contraseña"
                  value={newPatient.confirmPassword}
                  onChange={(e) => setNewPatient({...newPatient, confirmPassword: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Nombre"
                  value={newPatient.first_name}
                  onChange={(e) => setNewPatient({...newPatient, first_name: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Apellido"
                  value={newPatient.last_name}
                  onChange={(e) => setNewPatient({...newPatient, last_name: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="email"
                  placeholder="Email"
                  value={newPatient.email}
                  onChange={(e) => setNewPatient({...newPatient, email: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="tel"
                  placeholder="Teléfono"
                  value={newPatient.phone_number}
                  onChange={(e) => setNewPatient({...newPatient, phone_number: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Identificación"
                  value={newPatient.identification}
                  onChange={(e) => setNewPatient({...newPatient, identification: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Dirección"
                  value={newPatient.address}
                  onChange={(e) => setNewPatient({...newPatient, address: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Tipo de Sangre"
                  value={newPatient.blood_type}
                  onChange={(e) => setNewPatient({...newPatient, blood_type: e.target.value})}
                />
              </div>
              <button type="submit" className="btn-submit">Crear Paciente</button>
            </form>
          )}

          {editingPatient && (
            <form onSubmit={handleEditPatient} className="user-form">
              <h3>Editar Paciente</h3>
              <div className="form-row">
                <input
                  type="password"
                  placeholder="Contraseña"
                  value={editingPatient.password}
                  onChange={(e) => setEditingPatient({...editingPatient, password: e.target.value})}
                />
                <input
                  type="password"
                  placeholder="Confirmar Contraseña"
                  value={editingPatient.confirmPassword}
                  onChange={(e) => setEditingPatient({...editingPatient, confirmPassword: e.target.value})}
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Nombre"
                  value={editingPatient.first_name}
                  onChange={(e) => setEditingPatient({...editingPatient, first_name: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Apellido"
                  value={editingPatient.last_name}
                  onChange={(e) => setEditingPatient({...editingPatient, last_name: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="email"
                  placeholder="Email"
                  value={editingPatient.email}
                  onChange={(e) => setEditingPatient({...editingPatient, email: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="tel"
                  placeholder="Teléfono"
                  value={editingPatient.phone_number}
                  onChange={(e) => setEditingPatient({...editingPatient, phone_number: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Identificación"
                  value={editingPatient.identification}
                  onChange={(e) => setEditingPatient({...editingPatient, identification: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Dirección"
                  value={editingPatient.address}
                  onChange={(e) => setEditingPatient({...editingPatient, address: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Tipo de Sangre"
                  value={editingPatient.blood_type}
                  onChange={(e) => setEditingPatient({...editingPatient, blood_type: e.target.value})}
                />
              </div>
              <button type="submit" className="btn-submit">Actualizar Paciente</button>
              <button type="button" onClick={() => setEditingPatient(null)} className="btn-cancel">Cancelar</button>
            </form>
          )}

          <div className="users-list">
            <div className="list-header" onClick={() => setPatientsExpanded(!patientsExpanded)}>
              <h3>Pacientes Registrados ({patients.length})</h3>
              <span className={`arrow ${patientsExpanded ? 'expanded' : ''}`}>▼</span>
            </div>
            {patientsExpanded && (
              <table>
                <thead>
                  <tr>
                    <th>Identificación</th>
                    <th>Nombres</th>
                    <th>Apellidos</th>
                    <th>Número</th>
                    <th>Correo</th>
                    <th>Dirección</th>
                    <th>Tipo de Sangre</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map(patient => (
                    <tr key={patient._id}>
                      <td>{patient.identification}</td>
                      <td>{patient.first_name}</td>
                      <td>{patient.last_name}</td>
                      <td>{patient.phone_number}</td>
                      <td>{patient.email}</td>
                      <td>{patient.address}</td>
                      <td>{patient.blood_type}</td>
                      <td>
                        <button
                          onClick={() => setEditingPatient(patient)}
                          className="btn-edit"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeletePatient(patient._id)}
                          className="btn-delete"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="section">
          <div className="section-header">
            <h2>Gestión de Oficinas</h2>
            <button onClick={() => setShowOfficeForm(!showOfficeForm)} className="btn-primary">
              {showOfficeForm ? 'Cancelar' : 'Nueva Oficina'}
            </button>
          </div>

          {showOfficeForm && (
            <form onSubmit={handleCreateOffice} className="user-form">
              <h3>Crear Nueva Oficina</h3>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Código"
                  value={newOffice.code}
                  onChange={(e) => setNewOffice({...newOffice, code: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Nombre"
                  value={newOffice.name}
                  onChange={(e) => setNewOffice({...newOffice, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="number"
                  placeholder="Piso"
                  value={newOffice.floor}
                  onChange={(e) => setNewOffice({...newOffice, floor: e.target.value})}
                  required
                />
                <label>
                  <input
                    type="checkbox"
                    checked={newOffice.active}
                    onChange={(e) => setNewOffice({...newOffice, active: e.target.checked})}
                  />
                  Activa
                </label>
              </div>
              <button type="submit" className="btn-submit">Crear Oficina</button>
            </form>
          )}

          {editingOffice && (
            <form onSubmit={handleEditOffice} className="user-form">
              <h3>Editar Oficina</h3>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Código"
                  value={editingOffice.code}
                  onChange={(e) => setEditingOffice({...editingOffice, code: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Nombre"
                  value={editingOffice.name}
                  onChange={(e) => setEditingOffice({...editingOffice, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="number"
                  placeholder="Piso"
                  value={editingOffice.floor}
                  onChange={(e) => setEditingOffice({...editingOffice, floor: e.target.value})}
                  required
                />
                <label>
                  <input
                    type="checkbox"
                    checked={editingOffice.active}
                    onChange={(e) => setEditingOffice({...editingOffice, active: e.target.checked})}
                  />
                  Activa
                </label>
              </div>
              <button type="submit" className="btn-submit">Actualizar Oficina</button>
              <button type="button" onClick={() => setEditingOffice(null)} className="btn-cancel">Cancelar</button>
            </form>
          )}

          <div className="users-list">
            <div className="list-header" onClick={() => setOfficesExpanded(!officesExpanded)}>
              <h3>Oficinas Registradas ({offices.length})</h3>
              <span className={`arrow ${officesExpanded ? 'expanded' : ''}`}>▼</span>
            </div>
            {officesExpanded && (
              <table>
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Nombre</th>
                    <th>Piso</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {offices.map(office => (
                    <tr key={office._id}>
                      <td>{office.code}</td>
                      <td>{office.name}</td>
                      <td>{office.floor}</td>
                      <td>{office.active ? 'Activa' : 'Inactiva'}</td>
                      <td>
                        <button
                          onClick={() => setEditingOffice(office)}
                          className="btn-edit"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteOffice(office._id)}
                          className="btn-delete"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="section">
          <div className="section-header">
            <h2>Gestión de Medicamentos</h2>
            <button onClick={() => setShowMedicationForm(!showMedicationForm)} className="btn-primary">
              {showMedicationForm ? 'Cancelar' : 'Nuevo Medicamento'}
            </button>
          </div>

          {showMedicationForm && (
            <form onSubmit={handleCreateMedication} className="user-form">
              <h3>Crear Nuevo Medicamento</h3>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Código"
                  value={newMedication.code}
                  onChange={(e) => setNewMedication({...newMedication, code: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Nombre"
                  value={newMedication.name}
                  onChange={(e) => setNewMedication({...newMedication, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Descripción"
                  value={newMedication.description}
                  onChange={(e) => setNewMedication({...newMedication, description: e.target.value})}
                />
                <label>
                  <input
                    type="checkbox"
                    checked={newMedication.active}
                    onChange={(e) => setNewMedication({...newMedication, active: e.target.checked})}
                  />
                  Activo
                </label>
              </div>
              <button type="submit" className="btn-submit">Crear Medicamento</button>
            </form>
          )}

          {editingMedication && (
            <form onSubmit={handleEditMedication} className="user-form">
              <h3>Editar Medicamento</h3>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Código"
                  value={editingMedication.code}
                  onChange={(e) => setEditingMedication({...editingMedication, code: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Nombre"
                  value={editingMedication.name}
                  onChange={(e) => setEditingMedication({...editingMedication, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Descripción"
                  value={editingMedication.description}
                  onChange={(e) => setEditingMedication({...editingMedication, description: e.target.value})}
                />
                <label>
                  <input
                    type="checkbox"
                    checked={editingMedication.active}
                    onChange={(e) => setEditingMedication({...editingMedication, active: e.target.checked})}
                  />
                  Activo
                </label>
              </div>
              <button type="submit" className="btn-submit">Actualizar Medicamento</button>
              <button type="button" onClick={() => setEditingMedication(null)} className="btn-cancel">Cancelar</button>
            </form>
          )}

          <div className="users-list">
            <div className="list-header" onClick={() => setMedicationsExpanded(!medicationsExpanded)}>
              <h3>Medicamentos Registrados ({medications.length})</h3>
              <span className={`arrow ${medicationsExpanded ? 'expanded' : ''}`}>▼</span>
            </div>
            {medicationsExpanded && (
              <table>
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Nombre</th>
                    <th>Descripción</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {medications.map(medication => (
                    <tr key={medication._id}>
                      <td>{medication.code}</td>
                      <td>{medication.name}</td>
                      <td>{medication.description}</td>
                      <td>{medication.active ? 'Activo' : 'Inactivo'}</td>
                      <td>
                        <button
                          onClick={() => setEditingMedication(medication)}
                          className="btn-edit"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteMedication(medication._id)}
                          className="btn-delete"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
