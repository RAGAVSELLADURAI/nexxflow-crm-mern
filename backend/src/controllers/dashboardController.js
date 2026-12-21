const Customer = require('../models/Customer');
const Project = require('../models/Project');
const Quotation = require('../models/Quotation');

const getDashboardSummary = async (req, res, next) => {
  try {
    const orgId = req.user.organizationId;

    const [customersCount, projects, quotations] = await Promise.all([
      Customer.countDocuments({ organizationId: orgId }),
      Project.find({ organizationId: orgId })
        .populate('customerId', 'companyName')
        .sort({ createdAt: -1 })
        .lean(),
      Quotation.find({ organizationId: orgId })
        .populate('customerId', 'companyName')
        .populate('projectId', 'name projectCode projectCost')
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const totalProjectPortfolioCost = projects.reduce((sum, p) => sum + Number(p.projectCost || 0), 0);
    const totalQuotedValue = quotations.reduce((sum, q) => sum + Number(q.totalCost || 0), 0);
    const approvedRevenue = quotations
      .filter((q) => q.status === 'Approved')
      .reduce((sum, q) => sum + Number(q.totalCost || 0), 0);

    res.json({
      success: true,
      data: {
        metrics: {
          totalCustomers: customersCount,
          totalProjects: projects.length,
          totalProjectPortfolioCost,
          totalQuotations: quotations.length,
          totalQuotedValue,
          approvedRevenue,
        },
        recentProjects: projects.slice(0, 5),
        recentQuotations: quotations.slice(0, 5),
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardSummary };
