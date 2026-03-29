const express = require('express');
const router = express.Router();
const store = require('../data/store');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, (req, res) => {
  const { academicYear } = req.query;

  // Per program stats
  const programStats = store.programs.map(program => {
    const matrix = store.seatMatrices.find(
      s => s.programId === program.id && (!academicYear || s.academicYear === academicYear)
    );
    const dept = store.departments.find(d => d.id === program.departmentId);
    const campus = dept ? store.campuses.find(c => c.id === dept.campusId) : null;
    const institution = campus ? store.institutions.find(i => i.id === campus.institutionId) : null;

    if (!matrix) return null;

    const programApplicants = store.applicants.filter(
      a => a.programId === program.id && (!academicYear || a.academicYear === academicYear)
    );

    return {
      programId: program.id,
      programName: program.name,
      programCode: program.code,
      courseType: program.courseType,
      departmentName: dept?.name,
      campusName: campus?.name,
      institutionName: institution?.name,
      academicYear: matrix.academicYear,
      totalIntake: matrix.totalIntake,
      quotas: matrix.quotas,
      allocated: matrix.allocated,
      remaining: {
        KCET: matrix.quotas.KCET - matrix.allocated.KCET,
        COMEDK: matrix.quotas.COMEDK - matrix.allocated.COMEDK,
        Management: matrix.quotas.Management - matrix.allocated.Management,
      },
      totalAllocated: matrix.allocated.KCET + matrix.allocated.COMEDK + matrix.allocated.Management,
      totalRemaining: matrix.totalIntake - (matrix.allocated.KCET + matrix.allocated.COMEDK + matrix.allocated.Management),
      applicantsCount: programApplicants.length
    };
  }).filter(Boolean);

  // Overall stats
  const allApplicants = academicYear
    ? store.applicants.filter(a => a.academicYear === academicYear)
    : store.applicants;

  const pendingDocuments = allApplicants.filter(a => {
    return Object.values(a.documents || {}).some(v => v === 'pending');
  });

  const feePending = allApplicants.filter(a => a.feeStatus === 'pending' && a.status === 'allocated');

  const confirmed = allApplicants.filter(a => a.status === 'confirmed');

  res.json({
    summary: {
      totalApplicants: allApplicants.length,
      totalConfirmed: confirmed.length,
      pendingDocuments: pendingDocuments.length,
      feePending: feePending.length,
      totalPrograms: store.programs.length,
      totalInstitutions: store.institutions.length
    },
    programStats,
    recentApplicants: allApplicants.slice(-5).reverse(),
    pendingDocumentApplicants: pendingDocuments.slice(0, 10),
    feePendingApplicants: feePending.slice(0, 10)
  });
});

module.exports = router;
