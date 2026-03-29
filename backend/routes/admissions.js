const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const store = require('../data/store');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// GET all admissions
router.get('/', authMiddleware, (req, res) => {
  res.json(store.admissions);
});

// POST allocate seat
router.post('/allocate', authMiddleware, roleMiddleware('admin', 'officer'), (req, res) => {
  const { applicantId } = req.body;

  const applicant = store.applicants.find(a => a.id === applicantId);
  if (!applicant) return res.status(404).json({ error: 'Applicant not found' });

  if (applicant.status !== 'applied')
    return res.status(400).json({ error: `Cannot allocate: applicant is already ${applicant.status}` });

  // Check if already allocated
  if (store.admissions.find(a => a.applicantId === applicantId))
    return res.status(400).json({ error: 'Seat already allocated for this applicant' });

  // Find seat matrix
  const matrix = store.seatMatrices.find(
    s => s.programId === applicant.programId && s.academicYear === applicant.academicYear
  );
  if (!matrix) return res.status(400).json({ error: 'No seat matrix configured for this program and year' });

  const quota = applicant.quotaType;
  const available = matrix.quotas[quota] - matrix.allocated[quota];

  if (available <= 0)
    return res.status(400).json({ error: `Quota ${quota} is full. No seats available.` });

  // Lock seat
  matrix.allocated[quota] += 1;
  applicant.status = 'allocated';

  const allocation = {
    id: uuidv4(),
    applicantId,
    programId: applicant.programId,
    academicYear: applicant.academicYear,
    quota,
    seatMatrixId: matrix.id,
    admissionNumber: null,
    status: 'allocated', // allocated | confirmed
    allocatedAt: new Date().toISOString(),
    allocatedBy: req.user.id
  };

  store.admissions.push(allocation);
  res.status(201).json({ allocation, applicant, matrix });
});

// POST confirm admission (generate admission number)
router.post('/confirm/:allocationId', authMiddleware, roleMiddleware('admin', 'officer'), (req, res) => {
  const allocation = store.admissions.find(a => a.id === req.params.allocationId);
  if (!allocation) return res.status(404).json({ error: 'Allocation not found' });

  if (allocation.status === 'confirmed')
    return res.status(400).json({ error: 'Admission already confirmed' });

  const applicant = store.applicants.find(a => a.id === allocation.applicantId);
  if (!applicant) return res.status(404).json({ error: 'Applicant not found' });

  // Must have fee paid
  if (applicant.feeStatus !== 'paid')
    return res.status(400).json({ error: 'Admission can only be confirmed after fee is paid' });

  // Generate admission number
  const program = store.programs.find(p => p.id === allocation.programId);
  const institution = getInstitutionForProgram(program);
  const instCode = institution ? institution.code : 'INST';
  const year = allocation.academicYear;
  const courseType = program?.courseType || 'UG';
  const progCode = program?.code || 'PROG';
  const quota = allocation.quota;

  // Count existing confirmed admissions for this program+quota+year for sequential number
  const existingCount = store.admissions.filter(
    a => a.programId === allocation.programId &&
         a.quota === quota &&
         a.academicYear === allocation.academicYear &&
         a.status === 'confirmed'
  ).length + 1;

  const seqNum = String(existingCount).padStart(4, '0');
  const admissionNumber = `${instCode}/${year}/${courseType}/${progCode}/${quota}/${seqNum}`;

  allocation.admissionNumber = admissionNumber;
  allocation.status = 'confirmed';
  allocation.confirmedAt = new Date().toISOString();
  applicant.status = 'confirmed';

  res.json({ allocation, admissionNumber });
});

// GET single allocation
router.get('/:id', authMiddleware, (req, res) => {
  const allocation = store.admissions.find(a => a.id === req.params.id);
  if (!allocation) return res.status(404).json({ error: 'Allocation not found' });
  res.json(allocation);
});

function getInstitutionForProgram(program) {
  if (!program) return null;
  const dept = store.departments.find(d => d.id === program.departmentId);
  if (!dept) return null;
  const campus = store.campuses.find(c => c.id === dept.campusId);
  if (!campus) return null;
  return store.institutions.find(i => i.id === campus.institutionId);
}

module.exports = router;
