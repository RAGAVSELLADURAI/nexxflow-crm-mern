const Project = require('../models/Project');
const Customer = require('../models/Customer');
const Quotation = require('../models/Quotation');
const logAudit = require('../utils/audit');

const getProjects = async (req, res, next) => {
  try {
    const filter = { organizationId: req.user.organizationId };
    if (req.query.customerId) {
      filter.customerId = req.query.customerId;
    }

    const projects = await Project.find(filter)
      .populate('customerId', 'companyName contactName email country')
      .sort({ createdAt: -1 })
      .lean();

    const quoteStats = await Quotation.aggregate([
      { $match: { organizationId: req.user.organizationId } },
      {
        $group: {
          _id: '$projectId',
          quotationCount: { $sum: 1 },
          approvedValue: {
            $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, '$totalCost', 0] },
          },
        },
      },
    ]);

    const quoteMap = Object.fromEntries(quoteStats.map((q) => [String(q._id), q]));

    const data = projects.map((p) => ({
      ...p,
      quotationCount: quoteMap[String(p._id)]?.quotationCount || 0,
      approvedQuotationValue: quoteMap[String(p._id)]?.approvedValue || 0,
    }));

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const createProject = async (req, res, next) => {
  try {
    const customer = await Customer.findOne({
      _id: req.body.customerId,
      organizationId: req.user.organizationId,
    });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Selected customer not found.' });
    }

    const count = await Project.countDocuments({ organizationId: req.user.organizationId });
    const projectCode =
      req.body.projectCode || `PRJ-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;

    const project = await Project.create({
      ...req.body,
      projectCode,
      organizationId: req.user.organizationId,
      createdBy: req.user._id,
    });

    const populated = await project.populate('customerId', 'companyName contactName email country');
    await logAudit({ req, action: 'PROJECT_CREATED', entityType: 'Project', entityId: project._id });
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

const updateProject = async (req, res, next) => {
  try {
    if (req.body.customerId) {
      const customer = await Customer.findOne({
        _id: req.body.customerId,
        organizationId: req.user.organizationId,
      });
      if (!customer) {
        return res.status(404).json({ success: false, message: 'Selected customer not found.' });
      }
    }

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user.organizationId },
      req.body,
      { new: true, runValidators: true }
    ).populate('customerId', 'companyName contactName email country');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    await logAudit({ req, action: 'PROJECT_UPDATED', entityType: 'Project', entityId: project._id });
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};

const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    await Quotation.deleteMany({ projectId: project._id, organizationId: req.user.organizationId });
    await logAudit({ req, action: 'PROJECT_DELETED', entityType: 'Project', entityId: project._id });
    res.json({ success: true, message: 'Project deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProjects, createProject, updateProject, deleteProject };
