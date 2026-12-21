const express = require('express');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  customerSchema,
  projectSchema,
  quotationSchema,
  copilotSchema,
} = require('../validators/schemas');

const { getDashboardSummary } = require('../controllers/dashboardController');
const {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} = require('../controllers/customerController');
const {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const {
  getQuotations,
  createQuotation,
  updateQuotation,
  deleteQuotation,
} = require('../controllers/quotationController');
const { askCopilot } = require('../controllers/copilotController');

const router = express.Router();

// All routes below require verified JWT access token
router.use(protect);

// Executive Dashboard
router.get('/dashboard', getDashboardSummary);

// Customers
router.get('/customers', getCustomers);
router.post('/customers', validate(customerSchema), createCustomer);
router.put('/customers/:id', validate(customerSchema), updateCustomer);
router.delete('/customers/:id', deleteCustomer);

// Projects (Cost-focused, no Kanban/Tasks)
router.get('/projects', getProjects);
router.post('/projects', validate(projectSchema), createProject);
router.put('/projects/:id', validate(projectSchema), updateProject);
router.delete('/projects/:id', deleteProject);

// Quotations (Project-linked, no Quantity, no Subscriptions/One-Time, no GST)
router.get('/quotations', getQuotations);
router.post('/quotations', validate(quotationSchema), createQuotation);
router.put('/quotations/:id', validate(quotationSchema), updateQuotation);
router.delete('/quotations/:id', deleteQuotation);

// AI Copilot (Live Product + DB Q&A)
router.post('/copilot/ask', validate(copilotSchema), askCopilot);

module.exports = router;
