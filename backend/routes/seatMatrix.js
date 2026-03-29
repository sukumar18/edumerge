const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const store = require('../data/store');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// GET all seat matrices
router.get('/', authMiddleware, (req, res) => {
  res.json(store.seatMatrices);
});

// GET seat matrix by programId + academicYear
router.get('/program/:programId', authMiddleware, (req, res) => {
  const { academicYear } = req.query;
  let matrices = store.seatMatrices.filter(s => s.programId === req.params.programId);
  if (academicYear) matrices = matrices.filter(s => s.academicYear === academicYear);
  res.json(matrices);
});

// POST create seat matrix
router.post('/', authMiddleware, roleMiddleware('admin'), (req, res) => {
  const { programId, academicYear, totalIntake, quotas } = req.body;
  // quotas: { KCET: number, COMEDK: number, Management: number }
  if (!programId || !academicYear || !totalIntake || !quotas)
    return res.status(400).json({ error: 'All fields required' });

  if (!store.programs.find(p => p.id === programId))
    return res.status(400).json({ error: 'Program not found' });

  // Validate: sum of quotas must equal intake
  const quotaSum = (quotas.KCET || 0) + (quotas.COMEDK || 0) + (quotas.Management || 0);
  if (quotaSum !== totalIntake)
    return res.status(400).json({ error: `Quota sum (${quotaSum}) must equal total intake (${totalIntake})` });

  // Check duplicate
  if (store.seatMatrices.find(s => s.programId === programId && s.academicYear === academicYear))
    return res.status(400).json({ error: 'Seat matrix already exists for this program and year' });

  const matrix = {
    id: uuidv4(),
    programId,
    academicYear,
    totalIntake,
    quotas: { KCET: quotas.KCET || 0, COMEDK: quotas.COMEDK || 0, Management: quotas.Management || 0 },
    allocated: { KCET: 0, COMEDK: 0, Management: 0 },
    createdAt: new Date().toISOString()
  };
  store.seatMatrices.push(matrix);
  res.status(201).json(matrix);
});

// GET seat availability check
router.get('/check/:programId/:quotaType/:academicYear', authMiddleware, (req, res) => {
  const { programId, quotaType, academicYear } = req.params;
  const matrix = store.seatMatrices.find(s => s.programId === programId && s.academicYear === academicYear);
  if (!matrix) return res.status(404).json({ error: 'Seat matrix not found' });

  const available = matrix.quotas[quotaType] - matrix.allocated[quotaType];
  res.json({
    quota: quotaType,
    total: matrix.quotas[quotaType],
    allocated: matrix.allocated[quotaType],
    available,
    isAvailable: available > 0
  });
});

module.exports = router;
