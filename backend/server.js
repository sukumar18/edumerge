const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const masterRoutes = require('./routes/master');
const seatMatrixRoutes = require('./routes/seatMatrix');
const applicantRoutes = require('./routes/applicants');
const admissionRoutes = require('./routes/admissions');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/master', masterRoutes);
app.use('/api/seat-matrix', seatMatrixRoutes);
app.use('/api/applicants', applicantRoutes);
app.use('/api/admissions', admissionRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Edumerge API running on http://localhost:${PORT}`);
  console.log(`\n📋 Demo Credentials:`);
  console.log(`   Admin    → admin@edumerge.com / admin123`);
  console.log(`   Officer  → officer@edumerge.com / officer123`);
  console.log(`   Mgmt     → mgmt@edumerge.com / mgmt123\n`);
});

module.exports = app;
