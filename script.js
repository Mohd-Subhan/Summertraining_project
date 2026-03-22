// ------------------ Mock Data & Storage ------------------
let mockData = {
    patients: [
        { id: 1, name: "John Doe", age: 35, gender: "Male", contact: "john@email.com" },
        { id: 2, name: "Jane Smith", age: 28, gender: "Female", contact: "jane@email.com" }
    ],
    doctors: [
        { id: 1, name: "Dr. William Brown", specialization: "Cardiology", contact: "william@hospital.com" },
        { id: 2, name: "Dr. Sarah Johnson", specialization: "Pediatrics", contact: "sarah@hospital.com" }
    ],
    appointments: [
        { id: 1, patient_id: 1, doctor_id: 1, appointment_date: "2024-01-15 10:00:00" },
        { id: 2, patient_id: 2, doctor_id: 2, appointment_date: "2024-01-16 14:30:00" }
    ]
};

function initializeData() {
    const raw = localStorage.getItem('hospitalData');
    if (!raw) {
        localStorage.setItem('hospitalData', JSON.stringify(mockData));
        return;
    }
    // If stored data is corrupt, reset to defaults
    try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.patients)) {
            throw new Error('invalid');
        }
    } catch (e) {
        console.warn('hospitalData corrupted or invalid — resetting to default mockData');
        localStorage.setItem('hospitalData', JSON.stringify(mockData));
    }
}

function getData() {
    initializeData();
    try {
        return JSON.parse(localStorage.getItem('hospitalData'));
    } catch (e) {
        // Reset and return default
        localStorage.setItem('hospitalData', JSON.stringify(mockData));
        return JSON.parse(localStorage.getItem('hospitalData'));
    }
}

function saveData(data) {
    localStorage.setItem('hospitalData', JSON.stringify(data));
}

// ------------------ Patients ------------------
function loadPatients() {
    const data = getData();
    console.debug('loadPatients data snapshot:', data);
    const table = document.getElementById('patientsTable');
    if(!table){ console.warn('patientsTable element not found'); return; }

    if (!Array.isArray(data.patients) || data.patients.length === 0) {
        table.innerHTML = '<p class="text-muted">No patients found</p>';
        return;
    }

    let html = `
        <div class="table-responsive">
            <table class="table table-striped">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Age</th>
                        <th>Gender</th>
                        <th>Contact</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
    `;

    data.patients.forEach(patient => {
        html += `
            <tr>
                <td>${patient.id}</td>
                <td>${patient.name}</td>
                <td>${patient.age}</td>
                <td>${patient.gender}</td>
                <td>${patient.contact}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="deletePatient(${patient.id})">Delete</button>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table></div>';
    table.innerHTML = html;
}

function addPatient() {
    const form = document.getElementById('addPatientForm');
    const formData = new FormData(form);

    const name = formData.get('name').trim();
    const age = parseInt(formData.get('age'));
    const gender = formData.get('gender');
    const contact = formData.get('contact').trim();

    if (!name || !age || !gender || !contact) {
        alert("Please fill all fields!");
        return;
    }

    const data = getData();
    const newPatient = {
        id: Math.max(...data.patients.map(p => p.id), 0) + 1,
        name,
        age,
        gender,
        contact
    };

    data.patients.push(newPatient);
    saveData(data);
    form.reset();
    loadPatients();
    alert("Patient added successfully!");
}

function deletePatient(id) {
    if (!confirm("Are you sure you want to delete this patient?")) return;

    const data = getData();
    data.patients = data.patients.filter(p => p.id !== id);
    saveData(data);
    loadPatients();
}

// ------------------ Doctors ------------------
function loadDoctors() {
    const data = getData();
    console.debug('loadDoctors data snapshot:', data);
    const table = document.getElementById('doctorsTable');

    if (!data.doctors || data.doctors.length === 0) {
        table.innerHTML = '<p class="text-muted">No doctors found</p>';
        return;
    }

    let html = `
        <div class="table-responsive">
            <table class="table table-striped">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Specialization</th>
                        <th>Contact</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
    `;

    data.doctors.forEach(doctor => {
        html += `
            <tr>
                <td>${doctor.id}</td>
                <td>${doctor.name}</td>
                <td>${doctor.specialization}</td>
                <td>${doctor.contact}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="deleteDoctor(${doctor.id})">Delete</button>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table></div>';
    table.innerHTML = html;
}

function addDoctor() {
    const form = document.getElementById('addDoctorForm');
    const formData = new FormData(form);

    const name = formData.get('name').trim();
    const specialization = formData.get('specialization').trim();
    const contact = formData.get('contact').trim();

    if (!name || !specialization || !contact) {
        alert("Please fill all fields!");
        return;
    }

    const data = getData();
    const newDoctor = {
        id: Math.max(...data.doctors.map(d => d.id), 0) + 1,
        name,
        specialization,
        contact
    };

    data.doctors.push(newDoctor);
    saveData(data);
    form.reset();
    loadDoctors();
    alert("Doctor added successfully!");
}

function deleteDoctor(id) {
    if (!confirm("Are you sure you want to delete this doctor?")) return;

    const data = getData();
    data.doctors = data.doctors.filter(d => d.id !== id);
    saveData(data);
    loadDoctors();
}

// ------------------ Appointments ------------------
function loadFormOptions() {
    const data = getData();
    const patientSelect = document.getElementById('patientSelect');
    const doctorSelect = document.getElementById('doctorSelect');

    patientSelect.innerHTML = '<option value="">Select patient</option>';
    doctorSelect.innerHTML = '<option value="">Select doctor</option>';

    data.patients.forEach(p => {
        patientSelect.innerHTML += `<option value="${p.id}">${p.name}</option>`;
    });

    data.doctors.forEach(d => {
        doctorSelect.innerHTML += `<option value="${d.id}">${d.name} (${d.specialization})</option>`;
    });
}

function loadAppointments() {
    const data = getData();
    const table = document.getElementById('appointmentsTable');

    if (!data.appointments || data.appointments.length === 0) {
        table.innerHTML = '<p class="text-muted">No appointments found</p>';
        return;
    }

    let html = `
        <div class="table-responsive">
            <table class="table table-striped">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Patient</th>
                        <th>Doctor</th>
                        <th>Date & Time</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
    `;

    data.appointments.forEach(app => {
        const patient = data.patients.find(p => p.id === app.patient_id);
        const doctor = data.doctors.find(d => d.id === app.doctor_id);

        html += `
            <tr>
                <td>${app.id}</td>
                <td>${patient ? patient.name : 'Unknown'}</td>
                <td>${doctor ? doctor.name : 'Unknown'}</td>
                <td>${new Date(app.appointment_date).toLocaleString()}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="deleteAppointment(${app.id})">Delete</button>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table></div>';
    table.innerHTML = html;
}

function scheduleAppointment() {
    const form = document.getElementById('scheduleForm');
    const formData = new FormData(form);

    const patient_id = parseInt(formData.get('patient_id'));
    const doctor_id = parseInt(formData.get('doctor_id'));
    const appointment_date = formData.get('appointment_date').replace('T', ' ') + ':00';

    if (!patient_id || !doctor_id || !appointment_date) {
        alert("Please fill all fields!");
        return;
    }

    const data = getData();

    const duplicate = data.appointments.find(a =>
        a.patient_id === patient_id &&
        a.doctor_id === doctor_id &&
        a.appointment_date === appointment_date
    );

    if (duplicate) {
        alert("This appointment already exists!");
        return;
    }

    const newAppointment = {
        id: Math.max(...data.appointments.map(a => a.id), 0) + 1,
        patient_id,
        doctor_id,
        appointment_date
    };

    data.appointments.push(newAppointment);
    saveData(data);

    form.reset();
    loadAppointments();
    alert("Appointment scheduled successfully!");
}

function deleteAppointment(id) {
    if (!confirm("Are you sure you want to delete this appointment?")) return;

    const data = getData();
    data.appointments = data.appointments.filter(a => a.id !== id);
    saveData(data);
    loadAppointments();
}

// ------------------ Dashboard Charts ------------------
function loadDashboardCharts() {
    const data = getData();

    // Appointments by Doctor
    const doctorCounts = {};
    data.appointments.forEach(a => {
        const doctor = data.doctors.find(d => d.id === a.doctor_id);
        if (doctor) {
            doctorCounts[doctor.name] = (doctorCounts[doctor.name] || 0) + 1;
        }
    });
    const doctorLabels = Object.keys(doctorCounts);
    const doctorData = Object.values(doctorCounts); 
    const el1 = document.getElementById('appointmentsByDoctorChart') || document.getElementById('chartByDoctor');
    if (el1) {
        const ctx1 = el1.getContext('2d');
        new Chart(ctx1, {
        type: 'bar',
        data: {
            labels: doctorLabels,               
            datasets: [{
                label: 'Number of Appointments',
                data: doctorData,
                backgroundColor: 'rgba(54, 162, 235, 0.6)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        },  
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    precision: 0
                }
            }
        }
    });

    }

    // Appointments by Day
    const dayCounts = {};   
    data.appointments.forEach(a => {
        const date = new Date(a.appointment_date).toISOString().split('T')[0];
        dayCounts[date] = (dayCounts[date] || 0) + 1;
    });
    const dayLabels = Object.keys(dayCounts).sort(); 
    const dayData = dayLabels.map(date => dayCounts[date]);     
    const el2 = document.getElementById('appointmentsByDayChart') || document.getElementById('chartDaily');
    if (el2) {
        const ctx2 = el2.getContext('2d');
        new Chart(ctx2, {
        type: 'line',
        data: {     
            labels: dayLabels,
            datasets: [{
                label: 'Number of Appointments',     
                data: dayData,
                fill: false,
                borderColor: 'rgba(75, 192, 192, 1)',
                tension: 0.1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    precision: 0
                }
            }
        }
    });
    }

}