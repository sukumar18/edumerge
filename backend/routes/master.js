const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const store = require('../data/store');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// --- INSTITUTIONS ---
router.get('/institutions', authMiddleware, (req, res) => {
  res.json(store.institutions);
});

router.post('/institutions', authMiddleware, roleMiddleware('admin'), (req, res) => {
  const { name, code, address } = req.body;
  if (!name || !code) return res.status(400).json({ error: 'Name and code required' });
  if (store.institutions.find(i => i.code === code)) return res.status(400).json({ error: 'Institution code already exists' });
  const inst = { id: uuidv4(), name, code, address: address || '', createdAt: new Date().toISOString() };
  store.institutions.push(inst);
  res.status(201).json(inst);
});

router.delete('/institutions/:id', authMiddleware, roleMiddleware('admin'), (req, res) => {
  const idx = store.institutions.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  store.institutions.splice(idx, 1);
  res.json({ success: true });
});

// --- CAMPUSES ---
router.get('/campuses', authMiddleware, (req, res) => {
  res.json(store.campuses);
});

router.post('/campuses', authMiddleware, roleMiddleware('admin'), (req, res) => {
  const { name, institutionId, location } = req.body;
  if (!name || !institutionId) return res.status(400).json({ error: 'Name and institutionId required' });
  if (!store.institutions.find(i => i.id === institutionId)) return res.status(400).json({ error: 'Institution not found' });
  const campus = { id: uuidv4(), name, institutionId, location: location || '', createdAt: new Date().toISOString() };
  store.campuses.push(campus);
  res.status(201).json(campus);
});

router.delete('/campuses/:id', authMiddleware, roleMiddleware('admin'), (req, res) => {
  const idx = store.campuses.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  store.campuses.splice(idx, 1);
  res.json({ success: true });
});

// --- DEPARTMENTS ---
router.get('/departments', authMiddleware, (req, res) => {
  res.json(store.departments);
});

router.post('/departments', authMiddleware, roleMiddleware('admin'), (req, res) => {
  const { name, campusId } = req.body;
  if (!name || !campusId) return res.status(400).json({ error: 'Name and campusId required' });
  if (!store.campuses.find(c => c.id === campusId)) return res.status(400).json({ error: 'Campus not found' });
  const dept = { id: uuidv4(), name, campusId, createdAt: new Date().toISOString() };
  store.departments.push(dept);
  res.status(201).json(dept);
});

router.delete('/departments/:id', authMiddleware, roleMiddleware('admin'), (req, res) => {
  const idx = store.departments.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  store.departments.splice(idx, 1);
  res.json({ success: true });
});

// --- PROGRAMS ---
router.get('/programs', authMiddleware, (req, res) => {
  res.json(store.programs);
});

router.post('/programs', authMiddleware, roleMiddleware('admin'), (req, res) => {
  const { name, code, departmentId, courseType, entryType, admissionMode } = req.body;
  if (!name || !code || !departmentId || !courseType || !entryType || !admissionMode)
    return res.status(400).json({ error: 'All fields required' });
  if (!store.departments.find(d => d.id === departmentId)) return res.status(400).json({ error: 'Department not found' });
  const program = { id: uuidv4(), name, code, departmentId, courseType, entryType, admissionMode, createdAt: new Date().toISOString() };
  store.programs.push(program);
  res.status(201).json(program);
});

router.delete('/programs/:id', authMiddleware, roleMiddleware('admin'), (req, res) => {
  const idx = store.programs.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  store.programs.splice(idx, 1);
  res.json({ success: true });
});

// --- ACADEMIC YEARS ---
router.get('/academic-years', authMiddleware, (req, res) => {
  res.json(store.academicYears);
});

router.post('/academic-years', authMiddleware, roleMiddleware('admin'), (req, res) => {
  const { year } = req.body;
  if (!year) return res.status(400).json({ error: 'Year required' });
  if (store.academicYears.find(a => a.year === year)) return res.status(400).json({ error: 'Year already exists' });
  const ay = { id: uuidv4(), year, createdAt: new Date().toISOString() };
  store.academicYears.push(ay);
  res.status(201).json(ay);
});

module.exports = router;
