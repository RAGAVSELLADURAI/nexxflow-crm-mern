const Customer = require('../models/Customer');
const Project = require('../models/Project');
const Quotation = require('../models/Quotation');
const logAudit = require('../utils/audit');

const getCustomers = async (req, res, next) => {
  try {
    const orgId = req.user.organizationId;
    const customers = await Customer.find({ organizationId: orgId }).sort({ createdAt: -1 }).lean();

    const projectStats = await Project.aggregate([
      { $match: { organizationId: orgId } },
      {
        $group: {
          _id: '$customerId',
          projectCount: { $sum: 1 },
          totalProjectCost: { $sum: '$projectCost' },
        },
      },
    ]);

    const statsMap = Object.fromEntries(projectStats.map((s) => [String(s._id), s]));

    const data = customers.map((c) => ({
      ...c,
      projectCount: statsMap[String(c._id)]?.projectCount || 0,
      totalProjectCost: statsMap[String(c._id)]?.totalProjectCost || 0,
    }));

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const createCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.create({
      ...req.body,
      organizationId: req.user.organizationId,
      createdBy: req.user._id,
    });
    await logAudit({ req, action: 'CUSTOMER_CREATED', entityType: 'Customer', entityId: customer._id });
    res.status(201).json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

const updateCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user.organizationId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }
    await logAudit({ req, action: 'CUSTOMER_UPDATED', entityType: 'Customer', entityId: customer._id });
    res.json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

const deleteCustomer = async (req, res, next) => {
  try {
    const linkedProjects = await Project.countDocuments({
      customerId: req.params.id,
      organizationId: req.user.organizationId,
    });
    if (linkedProjects > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete customer with active projects. Remove or reassign projects first.',
      });
    }

    const customer = await Customer.findOneAndDelete({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }
    await Quotation.deleteMany({ customerId: customer._id, organizationId: req.user.organizationId });
    await logAudit({ req, action: 'CUSTOMER_DELETED', entityType: 'Customer', entityId: customer._id });
    res.json({ success: true, message: 'Customer deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCustomers, createCustomer, updateCustomer, deleteCustomer };
