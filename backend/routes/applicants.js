const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const store = require('../data/store');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// GET all applicants
router.get('/', authMiddleware, (req, res) => {
  res.json(store.applicants);
});

// GET single applicant
router.get('/:id', authMiddleware, (req, res) => {
  const applicant = store.applicants.find(a => a.id === req.params.id);
  if (!applicant) return res.status(404).json({ error: 'Applicant not found' });
  res.json(applicant);
});

// POST create applicant
router.post('/', authMiddleware, roleMiddleware('admin', 'officer'), (req, res) => {
  const {
    firstName, lastName, email, phone, dob, gender,
    category, entryType, quotaType, programId, academicYear,
    allotmentNumber, marks, qualifyingExam
  } = req.body;

  if (!firstName || !lastName || !email || !phone || !category || !entryType || !quotaType || !programId || !academicYear)
    return res.status(400).json({ error: 'Required fields missing' });

  if (!store.programs.find(p => p.id === programId))
    return res.status(400).json({ error: 'Program not found' });

  // Validate allotmentNumber for govt quota
  if ((quotaType === 'KCET' || quotaType === 'COMEDK') && !allotmentNumber)
    return res.status(400).json({ error: 'Allotment number required for government quota' });

  const applicant = {
    id: uuidv4(),
    firstName, lastName, email, phone,
    dob: dob || '',
    gender: gender || '',
    category,
    entryType,
    quotaType,
    programId,
    academicYear,
    allotmentNumber: allotmentNumber || '',
    marks: marks || '',
    qualifyingExam: qualifyingExam || '',
    documents: {
      tenthMarksheet: 'pending',
      twelfthMarksheet: 'pending',
      transferCertificate: 'pending',
      casteCertificate: category !== 'GM' ? 'pending' : 'verified',
      allotmentLetter: (quotaType === 'KCET' || quotaType === 'COMEDK') ? 'pending' : 'verified'
    },
    feeStatus: 'pending',
    status: 'applied', // applied | allocated | confirmed | rejected
    createdAt: new Date().toISOString(),
    createdBy: req.user.id
  };

  store.applicants.push(applicant);
  res.status(201).json(applicant);
});

// PATCH update documents
router.patch('/:id/documents', authMiddleware, roleMiddleware('admin', 'officer'), (req, res) => {
  const applicant = store.applicants.find(a => a.id === req.params.id);
  if (!applicant) return res.status(404).json({ error: 'Applicant not found' });

  const { documents } = req.body;
  applicant.documents = { ...applicant.documents, ...documents };
  res.json(applicant);
});

// PATCH update fee status
router.patch('/:id/fee', authMiddleware, roleMiddleware('admin', 'officer'), (req, res) => {
  const applicant = store.applicants.find(a => a.id === req.params.id);
  if (!applicant) return res.status(404).json({ error: 'Applicant not found' });

  applicant.feeStatus = req.body.feeStatus || 'pending';
  res.json(applicant);
});

module.exports = router;
