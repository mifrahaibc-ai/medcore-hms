const state = {
  db: null,
  view: 'dashboard',
  role: 'Admin',
  search: ''
};

const VIEW_TITLES = {
  dashboard: 'Hospital Dashboard',
  patients: 'Patients (EMR)',
  appointments: 'Appointments & OPD',
  staff: 'Doctors & Staff',
  beds: 'IPD & Bed Wards',
  pharmacy: 'Pharmacy & Inventory',
  labTests: 'Laboratory & Diagnostics',
  invoices: 'Billing & Invoices',
  emergencies: 'Emergency & Ambulance (ER)'
};

const PRIMARY_ACTIONS = {
  dashboard: '+ Register Patient',
  patients: '+ Register Patient',
  appointments: '+ Book Appointment',
  staff: '+ Add Staff Member',
  beds: '+ Add Bed',
  pharmacy: '+ Add Medicine',
  labTests: '+ Order Lab Test',
  invoices: '+ Create Invoice',
  emergencies: '+ Log ER Case'
};

const $ = (sel) => document.querySelector(sel);

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2600);
}

const LOCAL_DB_KEY = 'medcore_hms_db_v1';

function getDefaultSeed() {
  return {
    patients: [
      { id: 'PAT-1001', name: 'Amina Tariq', age: 34, gender: 'Female', bloodGroup: 'O+', phone: '+92-300-5551001', email: 'amina.t@example.com', address: '14 Gulberg III, Lahore', allergies: 'Penicillin', emergencyContact: 'Tariq Mahmood (+92-300-5551099)', status: 'Active', registeredAt: '2026-12-01' },
      { id: 'PAT-1002', name: 'Bilal Ahmed', age: 52, gender: 'Male', bloodGroup: 'A+', phone: '+92-321-5551002', email: 'bilal.a@example.com', address: '88 Clifton Block 4, Karachi', allergies: 'None', emergencyContact: 'Sana Bilal (+92-321-5551088)', status: 'Admitted', registeredAt: '2026-12-10' },
      { id: 'PAT-1003', name: 'Zainab Raza', age: 27, gender: 'Female', bloodGroup: 'B+', phone: '+92-333-5551003', email: 'zainab.r@example.com', address: '22 F-7/2, Islamabad', allergies: 'Sulfa drugs', emergencyContact: 'Raza Khan (+92-333-5551077)', status: 'Active', registeredAt: '2026-12-15' },
      { id: 'PAT-1004', name: 'Usman Ghani', age: 64, gender: 'Male', bloodGroup: 'AB-', phone: '+92-345-5551004', email: 'usman.g@example.com', address: '5 Model Town, Lahore', allergies: 'Aspirin', emergencyContact: 'Hamza Usman (+92-345-5551066)', status: 'Admitted', registeredAt: '2026-12-20' }
    ],
    staff: [
      { id: 'DOC-201', name: 'Dr. Ayesha Siddiqui', role: 'Doctor', department: 'Cardiology', specialization: 'Interventional Cardiology', phone: '+92-300-7772001', shift: 'Morning (08:00-16:00)', status: 'On Duty' },
      { id: 'DOC-202', name: 'Dr. Kamran Malik', role: 'Doctor', department: 'General Medicine', specialization: 'Internal Medicine', phone: '+92-300-7772002', shift: 'Morning (08:00-16:00)', status: 'On Duty' },
      { id: 'DOC-203', name: 'Dr. Hira Nadeem', role: 'Doctor', department: 'Pediatrics', specialization: 'Neonatology', phone: '+92-300-7772003', shift: 'Evening (14:00-22:00)', status: 'On Duty' },
      { id: 'STF-204', name: 'Nurse Sadia Iqbal', role: 'Nurse', department: 'ICU', specialization: 'Critical Care', phone: '+92-300-7772004', shift: 'Night (20:00-08:00)', status: 'On Duty' },
      { id: 'STF-205', name: 'Faisal Mehmood', role: 'Pharmacist', department: 'Pharmacy', specialization: 'Clinical Pharmacy', phone: '+92-300-7772005', shift: 'Morning (08:00-16:00)', status: 'On Duty' },
      { id: 'STF-206', name: 'Nadia Karim', role: 'Lab Technician', department: 'Pathology', specialization: 'Hematology', phone: '+92-300-7772006', shift: 'Morning (08:00-16:00)', status: 'On Leave' }
    ],
    appointments: [
      { id: 'APT-3001', patientId: 'PAT-1001', patientName: 'Amina Tariq', doctorId: 'DOC-201', doctorName: 'Dr. Ayesha Siddiqui', department: 'Cardiology', date: '2026-12-30', time: '09:30', type: 'Follow-up', status: 'Completed', notes: 'BP normal, continue medication' },
      { id: 'APT-3002', patientId: 'PAT-1003', patientName: 'Zainab Raza', doctorId: 'DOC-202', doctorName: 'Dr. Kamran Malik', department: 'General Medicine', date: '2026-12-30', time: '11:00', type: 'Consultation', status: 'Checked-In', notes: 'Fever and fatigue for 3 days' },
      { id: 'APT-3003', patientId: 'PAT-1004', patientName: 'Usman Ghani', doctorId: 'DOC-201', doctorName: 'Dr. Ayesha Siddiqui', department: 'Cardiology', date: '2026-12-31', time: '10:00', type: 'OPD Review', status: 'Scheduled', notes: 'Post-discharge ECG check' }
    ],
    beds: [
      { id: 'BED-ICU-01', ward: 'ICU', number: 'ICU-01', type: 'ICU', dailyRate: 15000, status: 'Occupied', patientId: 'PAT-1004', patientName: 'Usman Ghani', admittedAt: '2026-12-20' },
      { id: 'BED-ICU-02', ward: 'ICU', number: 'ICU-02', type: 'ICU', dailyRate: 15000, status: 'Available', patientId: null, patientName: null, admittedAt: null },
      { id: 'BED-GEN-01', ward: 'General Ward', number: 'GEN-101', type: 'General', dailyRate: 4000, status: 'Occupied', patientId: 'PAT-1002', patientName: 'Bilal Ahmed', admittedAt: '2026-12-10' },
      { id: 'BED-GEN-02', ward: 'General Ward', number: 'GEN-102', type: 'General', dailyRate: 4000, status: 'Available', patientId: null, patientName: null, admittedAt: null },
      { id: 'BED-GEN-03', ward: 'General Ward', number: 'GEN-103', type: 'General', dailyRate: 4000, status: 'Maintenance', patientId: null, patientName: null, admittedAt: null },
      { id: 'BED-MAT-01', ward: 'Maternity', number: 'MAT-201', type: 'Private', dailyRate: 8500, status: 'Available', patientId: null, patientName: null, admittedAt: null },
      { id: 'BED-PED-01', ward: 'Pediatrics', number: 'PED-301', type: 'Semi-Private', dailyRate: 6000, status: 'Available', patientId: null, patientName: null, admittedAt: null }
    ],
    pharmacy: [
      { id: 'MED-401', name: 'Amoxicillin 500mg', category: 'Antibiotic', batch: 'BCH-8821', stock: 240, minStock: 50, unitPrice: 25, expiry: '2027-08-15' },
      { id: 'MED-402', name: 'Paracetamol 500mg', category: 'Analgesic', batch: 'BCH-9910', stock: 520, minStock: 100, unitPrice: 10, expiry: '2028-01-20' },
      { id: 'MED-403', name: 'Atorvastatin 20mg', category: 'Cardiovascular', batch: 'BCH-4412', stock: 18, minStock: 30, unitPrice: 65, expiry: '2027-05-10' },
      { id: 'MED-404', name: 'Insulin Glargine', category: 'Endocrine', batch: 'BCH-7731', stock: 12, minStock: 20, unitPrice: 1200, expiry: '2027-03-01' },
      { id: 'MED-405', name: 'Omeprazole 20mg', category: 'Gastrointestinal', batch: 'BCH-5520', stock: 180, minStock: 40, unitPrice: 30, expiry: '2027-11-30' }
    ],
    labTests: [
      { id: 'LAB-5001', patientId: 'PAT-1002', patientName: 'Bilal Ahmed', testName: 'Complete Blood Count (CBC)', doctorName: 'Dr. Kamran Malik', orderedAt: '2026-12-29', status: 'Completed', result: 'WBC: 7.4, RBC: 4.8, Hb: 13.9 g/dL (Normal)', cost: 1200 },
      { id: 'LAB-5002', patientId: 'PAT-1004', patientName: 'Usman Ghani', testName: 'Lipid Panel & Troponin-I', doctorName: 'Dr. Ayesha Siddiqui', orderedAt: '2026-12-30', status: 'Sample Collected', result: 'Pending analysis', cost: 3500 },
      { id: 'LAB-5003', patientId: 'PAT-1003', patientName: 'Zainab Raza', testName: 'Dengue NS1 Antigen', doctorName: 'Dr. Kamran Malik', orderedAt: '2026-12-30', status: 'Pending', result: '', cost: 1800 }
    ],
    invoices: [
      { id: 'INV-6001', patientId: 'PAT-1001', patientName: 'Amina Tariq', date: '2026-12-30', items: [{ desc: 'Cardiology Consultation', amount: 2500 }, { desc: 'ECG', amount: 1000 }], total: 3500, paid: 3500, status: 'Paid', method: 'Card' },
      { id: 'INV-6002', patientId: 'PAT-1002', patientName: 'Bilal Ahmed', date: '2026-12-29', items: [{ desc: 'General Ward (3 Days)', amount: 12000 }, { desc: 'CBC Lab Test', amount: 1200 }], total: 13200, paid: 5000, status: 'Partial', method: 'Cash' },
      { id: 'INV-6003', patientId: 'PAT-1004', patientName: 'Usman Ghani', date: '2026-12-30', items: [{ desc: 'ICU Bed (2 Days)', amount: 30000 }, { desc: 'Lipid Panel & Troponin-I', amount: 3500 }], total: 33500, paid: 0, status: 'Pending', method: 'Insurance' }
    ],
    emergencies: [
      { id: 'ER-7001', patientName: 'Tariq Jamil', age: 45, triage: 'Critical', chiefComplaint: 'Acute chest pain & shortness of breath', bay: 'ER-Bay 1', ambulance: 'AMB-02', arrivalTime: '2026-12-30 16:40', status: 'In Treatment' },
      { id: 'ER-7002', patientName: 'Maria Saleem', age: 19, triage: 'Urgent', chiefComplaint: 'Minor road traffic laceration', bay: 'ER-Bay 3', ambulance: 'Walk-in', arrivalTime: '2026-12-30 17:05', status: 'Waiting' }
    ]
  };
}

const ID_PREFIXES = {
  patients: 'PAT',
  staff: 'STF',
  appointments: 'APT',
  beds: 'BED',
  pharmacy: 'MED',
  labTests: 'LAB',
  invoices: 'INV',
  emergencies: 'ER'
};

function readLocalDb() {
  try {
    const saved = localStorage.getItem(LOCAL_DB_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // Corrupted localStorage JSON — re-seed safely
  }
  const seed = getDefaultSeed();
  localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(seed));
  return seed;
}

function localApi(path, options = {}) {
  const db = readLocalDb();

  if (path === '/api/db') return db;
  if (path === '/api/reset') {
    const seed = getDefaultSeed();
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(seed));
    return seed;
  }

  const match = path.match(/^\/api\/([a-zA-Z]+)(?:\/([^/]+))?$/);
  if (!match) return db;
  const [, collection, rawItemId] = match;
  const itemId = rawItemId ? decodeURIComponent(rawItemId) : undefined;
  if (!ID_PREFIXES[collection]) {
    throw new Error(`Unknown collection: ${collection}`);
  }
  if (!Array.isArray(db[collection])) db[collection] = [];

  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};

  if (method === 'GET' && itemId) {
    const found = db[collection].find(x => x.id === itemId);
    if (!found) throw new Error('Record not found');
    return found;
  }
  if (method === 'POST') {
    const id = body.id || `${ID_PREFIXES[collection]}-${Math.floor(1000 + Math.random() * 9000)}`;
    const record = { ...body, id };
    db[collection].unshift(record);
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
    return record;
  }
  if (method === 'PUT' && itemId) {
    const idx = db[collection].findIndex(x => x.id === itemId);
    if (idx === -1) throw new Error('Record not found');
    db[collection][idx] = { ...db[collection][idx], ...body, id: itemId };
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
    return db[collection][idx];
  }
  if (method === 'DELETE' && itemId) {
    const idx = db[collection].findIndex(x => x.id === itemId);
    if (idx === -1) throw new Error('Record not found');
    const [removed] = db[collection].splice(idx, 1);
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
    return removed;
  }
  return db[collection];
}

let useLocalFallback =
  window.location.protocol === 'file:' ||
  window.location.hostname === 'mifrah.commandercity.org' ||
  window.location.hostname.endsWith('.github.io') ||
  window.location.hostname.endsWith('.netlify.app') ||
  window.location.hostname.endsWith('.pages.dev');

async function api(path, options = {}) {
  if (useLocalFallback) {
    return localApi(path, options);
  }
  let res;
  try {
    res = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
  } catch {
    // Network unreachable (e.g. backend not running) — fall back to localStorage
    useLocalFallback = true;
    return localApi(path, options);
  }

  const contentType = res.headers.get('content-type') || '';
  if (!res.ok) {
    // Static hosts return HTML 404/405 for /api/* — switch to localStorage mode
    if ((res.status === 404 || res.status === 405) && !contentType.includes('application/json')) {
      useLocalFallback = true;
      return localApi(path, options);
    }
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }
  if (!contentType.includes('application/json')) {
    useLocalFallback = true;
    return localApi(path, options);
  }
  return res.json();
}

async function loadDb() {
  try {
    state.db = await api('/api/db');
    render();
  } catch (err) {
    showToast(`Error loading data: ${err.message}`);
  }
}

function badgeClass(status) {
  const s = String(status || '').toLowerCase();
  if (['active', 'available', 'completed', 'paid', 'on duty'].includes(s)) return 'badge-success';
  if (['scheduled', 'checked-in', 'in treatment', 'sample collected', 'partial'].includes(s)) return 'badge-info';
  if (['pending', 'waiting', 'maintenance', 'urgent', 'on leave'].includes(s)) return 'badge-warning';
  return 'badge-danger';
}

function filterList(list, fields) {
  const q = state.search.trim().toLowerCase();
  if (!q) return list;
  return list.filter(item => fields.some(f => String(item[f] || '').toLowerCase().includes(q)));
}

function openModal(title, html) {
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = html;
  $('#modalBackdrop').classList.remove('hidden');
}

function closeModal() {
  $('#modalBackdrop').classList.add('hidden');
  $('#modalBody').innerHTML = '';
}

function renderDashboard() {
  const { patients, appointments, beds, pharmacy, labTests, invoices, emergencies, staff } = state.db;
  const availableBeds = beds.filter(b => b.status === 'Available').length;
  const occupiedBeds = beds.filter(b => b.status === 'Occupied').length;
  const lowStock = pharmacy.filter(m => m.stock <= m.minStock);
  const pendingLabs = labTests.filter(l => l.status !== 'Completed').length;
  const totalRevenue = invoices.reduce((sum, i) => sum + Number(i.paid || 0), 0);
  const onDutyStaff = staff.filter(s => s.status === 'On Duty').length;

  const wards = Array.from(new Set(beds.map(b => b.ward).filter(Boolean)));
  const wardBars = wards.map(w => {
    const wBeds = beds.filter(b => b.ward === w);
    const wOcc = wBeds.filter(b => b.status === 'Occupied').length;
    const pct = wBeds.length ? Math.round((wOcc / wBeds.length) * 100) : 0;
    return `
      <div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
          <span><strong>${esc(w)}</strong></span>
          <span class="kpi-sub" style="margin:0;">${wOcc} / ${wBeds.length} occupied (${pct}%)</span>
        </div>
        <div style="height:8px;background:var(--surface-alt);border-radius:999px;overflow:hidden;border:1px solid var(--border);">
          <div style="height:100%;width:${pct}%;background:var(--primary);border-radius:999px;"></div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="card" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;">
      <div>
        <div style="font-weight:700;font-size:15px;">Quick Clinical Actions</div>
        <div class="kpi-sub" style="margin:0;">${onDutyStaff} staff on duty &bull; ${occupiedBeds} IPD beds occupied</div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button class="btn btn-primary btn-sm" onclick="switchView('patients');openCreateModal();">+ Register Patient</button>
        <button class="btn btn-ghost btn-sm" onclick="switchView('appointments');openCreateModal();">+ Book Appointment</button>
        <button class="btn btn-ghost btn-sm" onclick="switchView('beds')">Manage Beds</button>
        <button class="btn btn-ghost btn-sm" onclick="switchView('labTests');openCreateModal();">+ Order Lab Test</button>
        <button class="btn btn-danger btn-sm" onclick="switchView('emergencies');openCreateModal();">+ Log ER Case</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="card">
        <div class="kpi-label">Total Patients</div>
        <div class="kpi-value">${patients.length}</div>
        <div class="kpi-sub">${patients.filter(p => p.status === 'Admitted').length} currently admitted</div>
      </div>
      <div class="card">
        <div class="kpi-label">Appointments</div>
        <div class="kpi-value">${appointments.length}</div>
        <div class="kpi-sub">${appointments.filter(a => a.status !== 'Completed').length} active in queue</div>
      </div>
      <div class="card">
        <div class="kpi-label">Available Beds</div>
        <div class="kpi-value">${availableBeds} / ${beds.length}</div>
        <div class="kpi-sub">${occupiedBeds} occupied</div>
      </div>
      <div class="card">
        <div class="kpi-label">Collected Revenue</div>
        <div class="kpi-value">PKR ${totalRevenue.toLocaleString()}</div>
        <div class="kpi-sub">${pendingLabs} pending lab tests</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">
          <span>Today's OPD Queue</span>
          <button class="btn btn-ghost btn-sm" onclick="switchView('appointments')">View All</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Patient</th><th>Doctor</th><th>Time</th><th>Status</th></tr></thead>
            <tbody>
              ${appointments.slice(0, 5).map(a => `
                <tr>
                  <td>${esc(a.patientName)}</td>
                  <td>${esc(a.doctorName)}</td>
                  <td>${esc(a.time)}</td>
                  <td><span class="badge ${badgeClass(a.status)}">${esc(a.status)}</span></td>
                </tr>
              `).join('') || '<tr><td colspan="4">No appointments</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>Ward Bed Occupancy</span>
          <button class="btn btn-ghost btn-sm" onclick="switchView('beds')">Bed Grid</button>
        </div>
        ${wardBars}
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">
          <span>Active Emergency Cases (ER)</span>
          <button class="btn btn-ghost btn-sm" onclick="switchView('emergencies')">View All</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Patient</th><th>Triage</th><th>Bay</th><th>Status</th></tr></thead>
            <tbody>
              ${emergencies.slice(0, 5).map(e => `
                <tr>
                  <td>${esc(e.patientName)}</td>
                  <td><span class="badge ${e.triage === 'Critical' ? 'badge-danger' : 'badge-warning'}">${esc(e.triage)}</span></td>
                  <td>${esc(e.bay)}</td>
                  <td><span class="badge ${badgeClass(e.status)}">${esc(e.status)}</span></td>
                </tr>
              `).join('') || '<tr><td colspan="4">No active ER cases</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>Low Stock Pharmacy Alerts</span>
          <button class="btn btn-ghost btn-sm" onclick="switchView('pharmacy')">Manage Stock</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Medicine</th><th>Stock</th><th>Min</th><th>Expiry</th></tr></thead>
            <tbody>
              ${lowStock.map(m => `
                <tr>
                  <td>${esc(m.name)}</td>
                  <td><span class="badge badge-danger">${m.stock}</span></td>
                  <td>${m.minStock}</td>
                  <td>${esc(m.expiry)}</td>
                </tr>
              `).join('') || '<tr><td colspan="4">All medicines well stocked</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderPatients() {
  const list = filterList(state.db.patients, ['id', 'name', 'phone', 'bloodGroup', 'status']);
  return `
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>Age/Gender</th><th>Blood</th><th>Phone</th><th>Allergies</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            ${list.map(p => `
              <tr>
                <td><strong>${esc(p.id)}</strong></td>
                <td>${esc(p.name)}</td>
                <td>${esc(p.age)} / ${esc(p.gender)}</td>
                <td><span class="badge badge-info">${esc(p.bloodGroup)}</span></td>
                <td>${esc(p.phone)}</td>
                <td>${esc(p.allergies || 'None')}</td>
                <td><span class="badge ${badgeClass(p.status)}">${esc(p.status)}</span></td>
                <td>
                  <button class="btn btn-ghost btn-sm" onclick="viewPatient('${esc(p.id)}')">EMR</button>
                  <button class="btn btn-danger btn-sm" onclick="deleteRecord('patients','${esc(p.id)}')">Delete</button>
                </td>
              </tr>
            `).join('') || '<tr><td colspan="8">No patients found.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAppointments() {
  const list = filterList(state.db.appointments, ['id', 'patientName', 'doctorName', 'department', 'status']);
  return `
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>ID</th><th>Patient</th><th>Doctor</th><th>Department</th><th>Date &amp; Time</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            ${list.map(a => `
              <tr>
                <td><strong>${esc(a.id)}</strong></td>
                <td>${esc(a.patientName)}</td>
                <td>${esc(a.doctorName)}</td>
                <td>${esc(a.department)}</td>
                <td>${esc(a.date)} ${esc(a.time)}</td>
                <td><span class="badge ${badgeClass(a.status)}">${esc(a.status)}</span></td>
                <td>
                  <select class="role-select" style="padding:4px 8px;" onchange="updateStatus('appointments','${esc(a.id)}',this.value)">
                    ${['Scheduled', 'Checked-In', 'Completed', 'Cancelled'].map(s => `<option value="${s}" ${a.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                </td>
              </tr>
            `).join('') || '<tr><td colspan="7">No appointments found.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderStaff() {
  const list = filterList(state.db.staff, ['id', 'name', 'role', 'department', 'specialization']);
  return `
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>Role</th><th>Department</th><th>Specialization</th><th>Shift</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            ${list.map(s => `
              <tr>
                <td><strong>${esc(s.id)}</strong></td>
                <td>${esc(s.name)}</td>
                <td>${esc(s.role)}</td>
                <td>${esc(s.department)}</td>
                <td>${esc(s.specialization)}</td>
                <td>${esc(s.shift)}</td>
                <td><span class="badge ${badgeClass(s.status)}">${esc(s.status)}</span></td>
                <td>
                  <button class="btn btn-ghost btn-sm" onclick="toggleStaffStatus('${esc(s.id)}')">Toggle Duty</button>
                </td>
              </tr>
            `).join('') || '<tr><td colspan="8">No staff found.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderBeds() {
  const list = filterList(state.db.beds, ['id', 'ward', 'number', 'patientName', 'status']);
  return `
    <div class="bed-grid">
      ${list.map(b => `
        <div class="bed-card ${esc((b.status || '').toLowerCase())}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>${esc(b.number)}</strong>
            <span class="badge ${badgeClass(b.status)}">${esc(b.status)}</span>
          </div>
          <div class="kpi-sub">${esc(b.ward)} &bull; PKR ${Number(b.dailyRate).toLocaleString()}/day</div>
          ${b.patientName ? `<div><strong>Patient:</strong> ${esc(b.patientName)}</div>` : '<div class="kpi-sub">Ready for admission</div>'}
          <div style="display:flex;gap:6px;margin-top:auto;">
            ${b.status === 'Available' ? `<button class="btn btn-primary btn-sm" onclick="openAdmitModal('${esc(b.id)}')">Admit</button>` : ''}
            ${b.status === 'Occupied' ? `<button class="btn btn-ghost btn-sm" onclick="dischargeBed('${esc(b.id)}')">Discharge</button>` : ''}
            ${b.status === 'Maintenance' ? `<button class="btn btn-ghost btn-sm" onclick="updateStatus('beds','${esc(b.id)}','Available')">Mark Available</button>` : ''}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderPharmacy() {
  const list = filterList(state.db.pharmacy, ['id', 'name', 'category', 'batch']);
  return `
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>ID</th><th>Medicine</th><th>Category</th><th>Batch</th><th>Stock</th><th>Unit Price</th><th>Expiry</th><th>Actions</th></tr>
          </thead>
          <tbody>
            ${list.map(m => `
              <tr>
                <td><strong>${esc(m.id)}</strong></td>
                <td>${esc(m.name)}</td>
                <td>${esc(m.category)}</td>
                <td>${esc(m.batch)}</td>
                <td><span class="badge ${m.stock <= m.minStock ? 'badge-danger' : 'badge-success'}">${m.stock}</span></td>
                <td>PKR ${m.unitPrice}</td>
                <td>${esc(m.expiry)}</td>
                <td>
                  <button class="btn btn-ghost btn-sm" onclick="adjustStock('${esc(m.id)}', -1)">Dispense 1</button>
                  <button class="btn btn-ghost btn-sm" onclick="adjustStock('${esc(m.id)}', 20)">+20 Stock</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderLabTests() {
  const list = filterList(state.db.labTests, ['id', 'patientName', 'testName', 'doctorName', 'status']);
  return `
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>ID</th><th>Patient</th><th>Test</th><th>Ordered By</th><th>Status</th><th>Result</th><th>Actions</th></tr>
          </thead>
          <tbody>
            ${list.map(l => `
              <tr>
                <td><strong>${esc(l.id)}</strong></td>
                <td>${esc(l.patientName)}</td>
                <td>${esc(l.testName)}</td>
                <td>${esc(l.doctorName)}</td>
                <td><span class="badge ${badgeClass(l.status)}">${esc(l.status)}</span></td>
                <td>${esc(l.result || '—')}</td>
                <td>
                  <button class="btn btn-ghost btn-sm" onclick="openLabResultModal('${esc(l.id)}')">Update Result</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderInvoices() {
  const list = filterList(state.db.invoices, ['id', 'patientName', 'status', 'method']);
  return `
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Invoice</th><th>Patient</th><th>Date</th><th>Total</th><th>Paid</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            ${list.map(i => `
              <tr>
                <td><strong>${esc(i.id)}</strong></td>
                <td>${esc(i.patientName)}</td>
                <td>${esc(i.date)}</td>
                <td>PKR ${Number(i.total).toLocaleString()}</td>
                <td>PKR ${Number(i.paid).toLocaleString()}</td>
                <td><span class="badge ${badgeClass(i.status)}">${esc(i.status)}</span></td>
                <td>
                  ${i.status !== 'Paid' ? `<button class="btn btn-primary btn-sm" onclick="markInvoicePaid('${esc(i.id)}')">Mark Paid</button>` : ''}
                  <button class="btn btn-ghost btn-sm" onclick="printInvoice('${esc(i.id)}')">Receipt</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderEmergencies() {
  const list = filterList(state.db.emergencies, ['id', 'patientName', 'triage', 'bay', 'status']);
  return `
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>ER ID</th><th>Patient</th><th>Triage</th><th>Chief Complaint</th><th>Bay</th><th>Ambulance</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            ${list.map(e => `
              <tr>
                <td><strong>${esc(e.id)}</strong></td>
                <td>${esc(e.patientName)} (${esc(e.age)}y)</td>
                <td><span class="badge ${e.triage === 'Critical' ? 'badge-danger' : 'badge-warning'}">${esc(e.triage)}</span></td>
                <td>${esc(e.chiefComplaint)}</td>
                <td>${esc(e.bay)}</td>
                <td>${esc(e.ambulance)}</td>
                <td><span class="badge ${badgeClass(e.status)}">${esc(e.status)}</span></td>
                <td>
                  <select class="role-select" style="padding:4px 8px;" onchange="updateStatus('emergencies','${esc(e.id)}',this.value)">
                    ${['Waiting', 'In Treatment', 'Admitted', 'Discharged'].map(s => `<option value="${s}" ${e.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function render() {
  if (!state.db) return;
  $('#viewTitle').textContent = VIEW_TITLES[state.view] || 'Dashboard';
  $('#primaryActionBtn').textContent = PRIMARY_ACTIONS[state.view] || '+ New Record';

  const renderers = {
    dashboard: renderDashboard,
    patients: renderPatients,
    appointments: renderAppointments,
    staff: renderStaff,
    beds: renderBeds,
    pharmacy: renderPharmacy,
    labTests: renderLabTests,
    invoices: renderInvoices,
    emergencies: renderEmergencies
  };

  $('#viewContent').innerHTML = (renderers[state.view] || renderDashboard)();
}

const VALID_VIEWS = new Set(Object.keys(VIEW_TITLES));
const LAST_VIEW_KEY = 'medcore_hms_last_view';

function getInitialView() {
  const hashView = window.location.hash.replace(/^#/, '').trim();
  if (VALID_VIEWS.has(hashView)) return hashView;
  try {
    const saved = localStorage.getItem(LAST_VIEW_KEY);
    if (VALID_VIEWS.has(saved)) return saved;
  } catch {
    // Ignore storage errors
  }
  return 'dashboard';
}

function syncNavActive(view) {
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
  document.querySelectorAll('.mobile-tab[data-view]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
}

function setSidebarOpen(open) {
  $('#sidebar')?.classList.toggle('open', open);
  $('#sidebarOverlay')?.classList.toggle('hidden', !open);
}

function setUrlHash(view) {
  const target = `#${view}`;
  if (window.location.hash === target) return;
  try {
    window.history.replaceState(null, '', target);
  } catch {
    try {
      window.location.hash = view;
    } catch {
      // Ignore hash errors
    }
  }
}

function switchView(view, updateHash = true) {
  const nextView = VALID_VIEWS.has(view) ? view : 'dashboard';
  state.view = nextView;
  syncNavActive(nextView);
  try {
    localStorage.setItem(LAST_VIEW_KEY, nextView);
  } catch {
    // Ignore storage errors
  }
  if (updateHash) {
    setUrlHash(nextView);
  }
  setSidebarOpen(false);
  render();
}

async function deleteRecord(collection, id) {
  if (!confirm(`Delete ${id}?`)) return;
  try {
    await api(`/api/${collection}/${encodeURIComponent(id)}`, { method: 'DELETE' });
    showToast(`Deleted ${id}`);
    await loadDb();
  } catch (err) {
    showToast(`Error: ${err.message}`);
  }
}

async function updateStatus(collection, id, status) {
  try {
    await api(`/api/${collection}/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify({ status }) });
    showToast(`Updated ${id} to ${status}`);
    await loadDb();
  } catch (err) {
    showToast(`Error: ${err.message}`);
  }
}

async function toggleStaffStatus(id) {
  const staff = state.db.staff.find(s => s.id === id);
  if (!staff) return;
  const next = staff.status === 'On Duty' ? 'On Leave' : 'On Duty';
  await updateStatus('staff', id, next);
}

async function adjustStock(id, delta) {
  const med = state.db.pharmacy.find(m => m.id === id);
  if (!med) return;
  try {
    const stock = Math.max(0, Number(med.stock || 0) + delta);
    await api(`/api/pharmacy/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify({ stock }) });
    showToast(`${med.name} stock: ${stock}`);
    await loadDb();
  } catch (err) {
    showToast(`Error: ${err.message}`);
  }
}

async function dischargeBed(bedId) {
  const bed = state.db.beds.find(b => b.id === bedId);
  try {
    await api(`/api/beds/${encodeURIComponent(bedId)}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'Available', patientId: null, patientName: null, admittedAt: null })
    });
    if (bed && bed.patientId) {
      const patient = state.db.patients.find(p => p.id === bed.patientId);
      if (patient) {
        await api(`/api/patients/${encodeURIComponent(patient.id)}`, {
          method: 'PUT',
          body: JSON.stringify({ status: 'Active' })
        });
      }
    }
    showToast(`Bed ${bedId} discharged`);
    await loadDb();
  } catch (err) {
    showToast(`Error: ${err.message}`);
  }
}

async function markInvoicePaid(id) {
  const inv = state.db.invoices.find(i => i.id === id);
  if (!inv) return;
  try {
    await api(`/api/invoices/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ paid: inv.total, status: 'Paid' })
    });
    showToast(`Invoice ${id} marked Paid`);
    await loadDb();
  } catch (err) {
    showToast(`Error: ${err.message}`);
  }
}

function viewPatient(id) {
  const p = state.db.patients.find(x => x.id === id);
  if (!p) return;
  openModal(`EMR — ${p.name} (${p.id})`, `
    <div class="form-grid">
      <div><strong>Age / Gender:</strong> ${esc(p.age)} / ${esc(p.gender)}</div>
      <div><strong>Blood Group:</strong> ${esc(p.bloodGroup)}</div>
      <div><strong>Phone:</strong> ${esc(p.phone)}</div>
      <div><strong>Email:</strong> ${esc(p.email || '—')}</div>
      <div><strong>Address:</strong> ${esc(p.address || '—')}</div>
      <div><strong>Allergies:</strong> ${esc(p.allergies || 'None')}</div>
      <div><strong>Emergency Contact:</strong> ${esc(p.emergencyContact || '—')}</div>
      <div><strong>Status:</strong> <span class="badge ${badgeClass(p.status)}">${esc(p.status)}</span></div>
      <div><strong>Registered:</strong> ${esc(p.registeredAt)}</div>
    </div>
  `);
}

function printInvoice(id) {
  const inv = state.db.invoices.find(i => i.id === id);
  if (!inv) return;
  openModal(`Receipt — ${inv.id}`, `
    <div class="form-grid">
      <div><strong>Patient:</strong> ${esc(inv.patientName)} (${esc(inv.patientId)})</div>
      <div><strong>Date:</strong> ${esc(inv.date)}</div>
      <div><strong>Payment Method:</strong> ${esc(inv.method)}</div>
      <hr style="border-color:var(--border)" />
      ${(inv.items || []).map(it => `<div style="display:flex;justify-content:space-between;"><span>${esc(it.desc)}</span><strong>PKR ${Number(it.amount).toLocaleString()}</strong></div>`).join('')}
      <hr style="border-color:var(--border)" />
      <div style="display:flex;justify-content:space-between;"><strong>Total</strong><strong>PKR ${Number(inv.total).toLocaleString()}</strong></div>
      <div style="display:flex;justify-content:space-between;"><span>Paid</span><span>PKR ${Number(inv.paid).toLocaleString()}</span></div>
      <div class="form-actions">
        <button class="btn btn-primary" onclick="window.print()">Print</button>
      </div>
    </div>
  `);
}

function openAdmitModal(bedId) {
  const patients = state.db.patients.filter(p => p.status !== 'Admitted');
  if (!patients.length) {
    openModal(`Admit Patient to ${bedId}`, `
      <div class="form-grid">
        <p class="kpi-sub">All registered patients are already admitted, or no patients exist yet.</p>
        <div class="form-actions">
          <button type="button" class="btn btn-ghost" onclick="closeModal()">Close</button>
        </div>
      </div>
    `);
    return;
  }
  openModal(`Admit Patient to ${bedId}`, `
    <form class="form-grid" onsubmit="submitAdmit(event, '${esc(bedId)}')">
      <div class="form-group">
        <label>Select Patient</label>
        <select name="patientId" required>
          ${patients.map(p => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.id)})</option>`).join('')}
        </select>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">Admit Patient</button>
      </div>
    </form>
  `);
}

async function submitAdmit(e, bedId) {
  e.preventDefault();
  const patientId = e.target.patientId.value;
  const patient = state.db.patients.find(p => p.id === patientId);
  if (!patient) return showToast('Selected patient not found');
  try {
    await api(`/api/beds/${encodeURIComponent(bedId)}`, {
      method: 'PUT',
      body: JSON.stringify({
        status: 'Occupied',
        patientId: patient.id,
        patientName: patient.name,
        admittedAt: new Date().toISOString().slice(0, 10)
      })
    });
    await api(`/api/patients/${encodeURIComponent(patient.id)}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'Admitted' })
    });
    closeModal();
    showToast(`${patient.name} admitted to ${bedId}`);
    await loadDb();
  } catch (err) {
    showToast(`Error: ${err.message}`);
  }
}

function openLabResultModal(id) {
  const lab = state.db.labTests.find(l => l.id === id);
  if (!lab) return;
  openModal(`Update Lab Test — ${id}`, `
    <form class="form-grid" onsubmit="submitLabResult(event, '${esc(id)}')">
      <div class="form-group">
        <label>Status</label>
        <select name="status">
          ${['Pending', 'Sample Collected', 'Completed'].map(s => `<option value="${s}" ${lab.status === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Result Summary</label>
        <textarea name="result" rows="3">${esc(lab.result)}</textarea>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">Save Result</button>
      </div>
    </form>
  `);
}

async function submitLabResult(e, id) {
  e.preventDefault();
  try {
    await api(`/api/labTests/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ status: e.target.status.value, result: e.target.result.value })
    });
    closeModal();
    showToast(`Lab test ${id} updated`);
    await loadDb();
  } catch (err) {
    showToast(`Error: ${err.message}`);
  }
}

function openCreateModal() {
  const v = state.view === 'dashboard' ? 'patients' : state.view;
  const patients = state.db.patients;
  const doctors = state.db.staff.filter(s => s.role === 'Doctor');

  const forms = {
    patients: `
      <form class="form-grid" onsubmit="submitCreate(event, 'patients')">
        <div class="form-row">
          <div class="form-group"><label>Full Name</label><input name="name" required /></div>
          <div class="form-group"><label>Age</label><input name="age" type="number" min="0" max="150" required /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Gender</label><select name="gender"><option>Female</option><option>Male</option><option>Other</option></select></div>
          <div class="form-group"><label>Blood Group</label><select name="bloodGroup"><option>O+</option><option>A+</option><option>B+</option><option>AB+</option><option>O-</option><option>A-</option><option>B-</option><option>AB-</option></select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Phone</label><input name="phone" required /></div>
          <div class="form-group"><label>Email</label><input name="email" type="email" /></div>
        </div>
        <div class="form-group"><label>Allergies</label><input name="allergies" value="None" /></div>
        <div class="form-group"><label>Address</label><input name="address" /></div>
        <div class="form-group"><label>Emergency Contact</label><input name="emergencyContact" /></div>
        <input type="hidden" name="status" value="Active" />
        <input type="hidden" name="registeredAt" value="${new Date().toISOString().slice(0, 10)}" />
        <div class="form-actions">
          <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Register Patient</button>
        </div>
      </form>`,
    appointments: patients.length && doctors.length ? `
      <form class="form-grid" onsubmit="submitCreate(event, 'appointments')">
        <div class="form-group"><label>Patient</label><select name="patientId" required>${patients.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></div>
        <div class="form-group"><label>Doctor</label><select name="doctorId" required>${doctors.map(d => `<option value="${esc(d.id)}">${esc(d.name)} (${esc(d.department)})</option>`).join('')}</select></div>
        <div class="form-row">
          <div class="form-group"><label>Date</label><input name="date" type="date" value="${new Date().toISOString().slice(0, 10)}" required /></div>
          <div class="form-group"><label>Time</label><input name="time" type="time" value="10:00" required /></div>
        </div>
        <div class="form-group"><label>Type</label><select name="type"><option>Consultation</option><option>Follow-up</option><option>OPD Review</option></select></div>
        <div class="form-group"><label>Notes</label><input name="notes" /></div>
        <input type="hidden" name="status" value="Scheduled" />
        <div class="form-actions">
          <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Book Appointment</button>
        </div>
      </form>` : `<div class="form-grid"><p class="kpi-sub">Please register at least one patient and one doctor before booking an appointment.</p><div class="form-actions"><button type="button" class="btn btn-ghost" onclick="closeModal()">Close</button></div></div>`,
    staff: `
      <form class="form-grid" onsubmit="submitCreate(event, 'staff')">
        <div class="form-group"><label>Name</label><input name="name" required /></div>
        <div class="form-row">
          <div class="form-group"><label>Role</label><select name="role"><option>Doctor</option><option>Nurse</option><option>Pharmacist</option><option>Lab Technician</option><option>Receptionist</option></select></div>
          <div class="form-group"><label>Department</label><input name="department" required /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Specialization</label><input name="specialization" required /></div>
          <div class="form-group"><label>Phone</label><input name="phone" /></div>
        </div>
        <div class="form-group"><label>Shift</label><input name="shift" value="Morning (08:00-16:00)" /></div>
        <input type="hidden" name="status" value="On Duty" />
        <div class="form-actions">
          <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Add Staff</button>
        </div>
      </form>`,
    beds: `
      <form class="form-grid" onsubmit="submitCreate(event, 'beds')">
        <div class="form-row">
          <div class="form-group"><label>Ward</label><input name="ward" value="General Ward" required /></div>
          <div class="form-group"><label>Bed Number</label><input name="number" placeholder="GEN-104" required /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Bed Type</label><select name="type"><option>General</option><option>Semi-Private</option><option>Private</option><option>ICU</option></select></div>
          <div class="form-group"><label>Daily Rate (PKR)</label><input name="dailyRate" type="number" min="0" value="4000" required /></div>
        </div>
        <input type="hidden" name="status" value="Available" />
        <div class="form-actions">
          <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Add Bed</button>
        </div>
      </form>`,
    pharmacy: `
      <form class="form-grid" onsubmit="submitCreate(event, 'pharmacy')">
        <div class="form-group"><label>Medicine Name</label><input name="name" required /></div>
        <div class="form-row">
          <div class="form-group"><label>Category</label><input name="category" required /></div>
          <div class="form-group"><label>Batch</label><input name="batch" required /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Stock</label><input name="stock" type="number" min="0" value="100" required /></div>
          <div class="form-group"><label>Unit Price (PKR)</label><input name="unitPrice" type="number" min="0" value="50" required /></div>
        </div>
        <div class="form-group"><label>Expiry Date</label><input name="expiry" type="date" value="2028-01-01" required /></div>
        <input type="hidden" name="minStock" value="25" />
        <div class="form-actions">
          <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Add Medicine</button>
        </div>
      </form>`,
    labTests: patients.length ? `
      <form class="form-grid" onsubmit="submitCreate(event, 'labTests')">
        <div class="form-group"><label>Patient</label><select name="patientId" required>${patients.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></div>
        <div class="form-group"><label>Test Name</label><input name="testName" placeholder="e.g. Complete Blood Count" required /></div>
        <div class="form-row">
          <div class="form-group"><label>Ordering Doctor</label><input name="doctorName" value="${esc(doctors[0]?.name || 'Dr. Kamran Malik')}" required /></div>
          <div class="form-group"><label>Cost (PKR)</label><input name="cost" type="number" min="0" value="1500" required /></div>
        </div>
        <input type="hidden" name="status" value="Pending" />
        <input type="hidden" name="orderedAt" value="${new Date().toISOString().slice(0, 10)}" />
        <div class="form-actions">
          <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Order Test</button>
        </div>
      </form>` : `<div class="form-grid"><p class="kpi-sub">Please register a patient before ordering a lab test.</p><div class="form-actions"><button type="button" class="btn btn-ghost" onclick="closeModal()">Close</button></div></div>`,
    invoices: patients.length ? `
      <form class="form-grid" onsubmit="submitCreate(event, 'invoices')">
        <div class="form-group"><label>Patient</label><select name="patientId" required>${patients.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></div>
        <div class="form-group"><label>Service Description</label><input name="desc" value="Consultation &amp; Lab Charges" required /></div>
        <div class="form-row">
          <div class="form-group"><label>Total Amount (PKR)</label><input name="total" type="number" min="0" value="2500" required /></div>
          <div class="form-group"><label>Payment Method</label><select name="method"><option>Cash</option><option>Card</option><option>Insurance</option></select></div>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Create Invoice</button>
        </div>
      </form>` : `<div class="form-grid"><p class="kpi-sub">Please register a patient before creating an invoice.</p><div class="form-actions"><button type="button" class="btn btn-ghost" onclick="closeModal()">Close</button></div></div>`,
    emergencies: `
      <form class="form-grid" onsubmit="submitCreate(event, 'emergencies')">
        <div class="form-row">
          <div class="form-group"><label>Patient Name</label><input name="patientName" required /></div>
          <div class="form-group"><label>Age</label><input name="age" type="number" min="0" max="150" required /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Triage</label><select name="triage"><option>Critical</option><option>Urgent</option><option>Standard</option></select></div>
          <div class="form-group"><label>ER Bay</label><input name="bay" value="ER-Bay 2" required /></div>
        </div>
        <div class="form-group"><label>Chief Complaint</label><input name="chiefComplaint" required /></div>
        <div class="form-group"><label>Ambulance / Arrival</label><input name="ambulance" value="Walk-in" /></div>
        <input type="hidden" name="status" value="Waiting" />
        <div class="form-actions">
          <button type="button" class="btn btn-ghost" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Log ER Case</button>
        </div>
      </form>`
  };

  openModal(PRIMARY_ACTIONS[v] || 'New Record', forms[v]);
}

async function submitCreate(e, collection) {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());

  if (collection === 'patients') {
    data.age = Number(data.age);
  }
  if (collection === 'appointments') {
    const p = state.db.patients.find(x => x.id === data.patientId);
    const d = state.db.staff.find(x => x.id === data.doctorId);
    data.patientName = p?.name || '';
    data.doctorName = d?.name || '';
    data.department = d?.department || 'General';
  }
  if (collection === 'labTests') {
    const p = state.db.patients.find(x => x.id === data.patientId);
    data.patientName = p?.name || '';
    data.result = '';
    data.cost = Number(data.cost || 0);
  }
  if (collection === 'invoices') {
    const p = state.db.patients.find(x => x.id === data.patientId);
    data.patientName = p?.name || '';
    data.date = new Date().toISOString().slice(0, 10);
    data.total = Number(data.total);
    data.paid = 0;
    data.status = 'Pending';
    data.items = [{ desc: data.desc, amount: data.total }];
    delete data.desc;
  }
  if (collection === 'pharmacy') {
    data.stock = Number(data.stock);
    data.minStock = Number(data.minStock);
    data.unitPrice = Number(data.unitPrice);
  }
  if (collection === 'beds') {
    data.dailyRate = Number(data.dailyRate);
    data.patientId = null;
    data.patientName = null;
    data.admittedAt = null;
  }
  if (collection === 'emergencies') {
    data.age = Number(data.age);
    data.arrivalTime = new Date().toISOString().slice(0, 16).replace('T', ' ');
  }

  try {
    await api(`/api/${collection}`, { method: 'POST', body: JSON.stringify(data) });
    closeModal();
    showToast('Record saved');
    await loadDb();
  } catch (err) {
    showToast(`Error: ${err.message}`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  state.view = getInitialView();
  syncNavActive(state.view);
  setUrlHash(state.view);
  $('#viewTitle').textContent = VIEW_TITLES[state.view] || 'Hospital Dashboard';
  $('#primaryActionBtn').textContent = PRIMARY_ACTIONS[state.view] || '+ New Record';

  window.addEventListener('hashchange', () => {
    const hashView = window.location.hash.replace(/^#/, '').trim();
    if (VALID_VIEWS.has(hashView) && hashView !== state.view) {
      switchView(hashView, false);
    }
  });

  $('#navList').addEventListener('click', (e) => {
    const btn = e.target.closest('.nav-item');
    if (btn) switchView(btn.dataset.view);
  });

  $('#globalSearch').addEventListener('input', (e) => {
    state.search = e.target.value;
    render();
  });

  $('#roleSelect').addEventListener('change', (e) => {
    state.role = e.target.value;
    showToast(`Switched role to ${state.role}`);
  });

  $('#themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('dark');
    $('#themeToggle').textContent = document.body.classList.contains('dark') ? 'Light Mode' : 'Dark Mode';
  });

  $('#menuToggle').addEventListener('click', () => {
    const isOpen = $('#sidebar').classList.contains('open');
    setSidebarOpen(!isOpen);
  });
  $('#sidebarOverlay')?.addEventListener('click', () => setSidebarOpen(false));
  $('#mobileMoreBtn')?.addEventListener('click', () => setSidebarOpen(true));
  $('#mobileBottomNav')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.mobile-tab[data-view]');
    if (btn) switchView(btn.dataset.view);
  });

  // PWA Install Mobile App prompt (Android/Chrome/Edge)
  let deferredInstallPrompt = null;
  const installBtn = $('#installAppBtn');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn?.classList.remove('hidden');
  });
  installBtn?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      showToast('App installed successfully!');
    }
    deferredInstallPrompt = null;
    installBtn.classList.add('hidden');
  });
  window.addEventListener('appinstalled', () => {
    installBtn?.classList.add('hidden');
    showToast('MedCore HMS installed on your device!');
  });
  $('#primaryActionBtn').addEventListener('click', openCreateModal);
  $('#modalClose').addEventListener('click', closeModal);
  $('#modalBackdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modalBackdrop') closeModal();
  });

  $('#resetDemoBtn').addEventListener('click', async () => {
    if (!confirm('Reset all hospital data to demo defaults?')) return;
    try {
      state.db = await api('/api/reset', { method: 'POST' });
      showToast('Demo data reset');
      render();
    } catch (err) {
      showToast(`Error: ${err.message}`);
    }
  });

  loadDb();
});
