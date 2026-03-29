// In-memory data store (simulates a database)
const store = {
  institutions: [],
  campuses: [],
  departments: [],
  programs: [],
  academicYears: [],
  seatMatrices: [],  // { id, programId, academicYear, totalIntake, quotas: { KCET, COMEDK, Management }, allocated: { KCET, COMEDK, Management } }
  applicants: [],
  admissions: [],
  users: [
    { id: 'u1', name: 'Admin User', email: 'admin@edumerge.com', password: 'admin123', role: 'admin' },
    { id: 'u2', name: 'Admission Officer', email: 'officer@edumerge.com', password: 'officer123', role: 'officer' },
    { id: 'u3', name: 'Management View', email: 'mgmt@edumerge.com', password: 'mgmt123', role: 'management' }
  ]
};

module.exports = store;
