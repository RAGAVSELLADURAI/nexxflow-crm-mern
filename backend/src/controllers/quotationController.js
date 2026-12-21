const Quotation = require('../models/Quotation');
const Customer = require('../models/Customer');
const Project = require('../models/Project');
const logAudit = require('../utils/audit');

// Always compute totalCost strictly on the server (never trust client-sent totals)
const computeTotalCost = (items) => {
  return items.reduce((sum, item) => sum + Number(item.cost || 0), 0);
};

const getQuotations = async (req, res, next) => {
  try {
    const quotations = await Quotation.find({ organizationId: req.user.organizationId })
      .populate('customerId', 'companyName contactName email country')
      .populate('projectId', 'name projectCode projectCost currency status')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: quotations });
  } catch (err) {
    next(err);
  }
};

const createQuotation = async (req, res, next) => {
  try {
    const { customerId, projectId, items, ...rest } = req.body;

    const [customer, project] = await Promise.all([
      Customer.findOne({ _id: customerId, organizationId: req.user.organizationId }),
      Project.findOne({ _id: projectId, customerId, organizationId: req.user.organizationId }),
    ]);

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Selected customer not found.' });
    }
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Selected project not found or does not belong to this customer.',
      });
    }

    const count = await Quotation.countDocuments({ organizationId: req.user.organizationId });
    const quotationNumber = `QT-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const totalCost = computeTotalCost(items);

    const quotation = await Quotation.create({
      ...rest,
      quotationNumber,
      customerId,
      projectId,
      items,
      totalCost,
      currency: rest.currency || project.currency || 'USD',
      organizationId: req.user.organizationId,
      createdBy: req.user._id,
    });

    const populated = await Quotation.findById(quotation._id)
      .populate('customerId', 'companyName contactName email country')
      .populate('projectId', 'name projectCode projectCost currency status');

    await logAudit({
      req,
      action: 'QUOTATION_CREATED',
      entityType: 'Quotation',
      entityId: quotation._id,
      metadata: { quotationNumber, totalCost },
    });

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

const updateQuotation = async (req, res, next) => {
  try {
    const { customerId, projectId, items, ...rest } = req.body;

    const project = await Project.findOne({
      _id: projectId,
      customerId,
      organizationId: req.user.organizationId,
    });
    if (!project) {
      return res.status(400).json({
        success: false,
        message: 'Project must belong to the selected customer.',
      });
    }

    const totalCost = computeTotalCost(items);

    const quotation = await Quotation.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user.organizationId },
      { ...rest, customerId, projectId, items, totalCost },
      { new: true, runValidators: true }
    )
      .populate('customerId', 'companyName contactName email country')
      .populate('projectId', 'name projectCode projectCost currency status');

    if (!quotation) {
      return res.status(404).json({ success: false, message: 'Quotation not found.' });
    }

    await logAudit({
      req,
      action: 'QUOTATION_UPDATED',
      entityType: 'Quotation',
      entityId: quotation._id,
      metadata: { status: quotation.status, totalCost },
    });

    res.json({ success: true, data: quotation });
  } catch (err) {
    next(err);
  }
};

const deleteQuotation = async (req, res, next) => {
  try {
    const quotation = await Quotation.findOneAndDelete({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });
    if (!quotation) {
      return res.status(404).json({ success: false, message: 'Quotation not found.' });
    }
    await logAudit({ req, action: 'QUOTATION_DELETED', entityType: 'Quotation', entityId: quotation._id });
    res.json({ success: true, message: 'Quotation deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getQuotations, createQuotation, updateQuotation, deleteQuotation };
