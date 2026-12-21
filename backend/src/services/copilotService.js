const Customer = require('../models/Customer');
const Project = require('../models/Project');
const Quotation = require('../models/Quotation');

const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
};

const PRODUCT_KNOWLEDGE = {
  overview:
    'NexxFlow AI CRM is an enterprise B2B Customer, Project Cost, and Quotation Management platform built on the MERN Stack (MongoDB, Express.js, React, Node.js). It is designed for global service and software companies that manage multiple projects per customer and require clean, tax-free (no GST), direct project-cost proposals.',
  security:
    'NexxFlow uses enterprise-grade security: bcrypt password hashing (12 salt rounds), short-lived JWT access tokens (15m) paired with HttpOnly/SameSite=Strict rotating refresh tokens, Helmet HTTP security headers, strict CORS allowlisting, express-rate-limit brute-force protection, express-mongo-sanitize (NoSQL injection defense), HPP protection, Zod schema validation on every endpoint, organization-scoped multi-tenancy, and immutable Audit Logging.',
  quotations:
    'In NexxFlow AI CRM, every Quotation is directly linked to both a Customer and a specific Project (since one customer can have multiple projects). Monthly Subscriptions, One-Time toggles, Quantity columns, and GST fields are intentionally removed for crisp global B2B proposals where every line item carries a direct Cost and totals are strictly recalculated server-side.',
  projects:
    'The Projects module focuses purely on Customer ownership, Project Code, Status (Proposed, Approved, Active, Completed, On Hold), Project Cost, and linked Quotations. Kanban boards and Task tracking menus are removed to keep the workspace executive-ready and financially focused.',
};

const answerProductQuery = async ({ organizationId, question }) => {
  const q = question.toLowerCase();

  const [customers, projects, quotations] = await Promise.all([
    Customer.find({ organizationId }).lean(),
    Project.find({ organizationId }).populate('customerId', 'companyName').lean(),
    Quotation.find({ organizationId })
      .populate('customerId', 'companyName')
      .populate('projectId', 'name projectCode projectCost')
      .lean(),
  ]);

  const totalProjectCost = projects.reduce((s, p) => s + Number(p.projectCost || 0), 0);
  const totalQuoted = quotations.reduce((s, item) => s + Number(item.totalCost || 0), 0);
  const approvedQuotations = quotations.filter((item) => item.status === 'Approved');
  const approvedTotal = approvedQuotations.reduce((s, item) => s + Number(item.totalCost || 0), 0);

  if (q.includes('security') || q.includes('safe') || q.includes('auth') || q.includes('jwt') || q.includes('encrypt')) {
    return `${PRODUCT_KNOWLEDGE.security}\n\nYour workspace currently enforces strict tenant isolation across ${customers.length} customers, ${projects.length} projects, and ${quotations.length} quotations.`;
  }

  if (q.includes('what is') || q.includes('about') || q.includes('explain') || q.includes('how does') || q.includes('feature')) {
    return `${PRODUCT_KNOWLEDGE.overview}\n\n• **Customers & Multi-Project Support:** Currently tracking **${customers.length} customers**.\n• **Projects (Cost-Focused, No Kanban/Tasks):** Currently tracking **${projects.length} projects** totaling **${formatCurrency(totalProjectCost)}**.\n• **Streamlined Quotations (No GST / No Qty / No Subscriptions):** Currently tracking **${quotations.length} quotations** totaling **${formatCurrency(totalQuoted)}**.`;
  }

  if (q.includes('quotation') || q.includes('quote') || q.includes('gst') || q.includes('subscription') || q.includes('quantity')) {
    const lines = quotations.slice(0, 6).map(
      (qt) =>
        `• **${qt.quotationNumber}** — ${qt.customerId?.companyName || 'Customer'} / *${qt.projectId?.name || 'Project'}*: **${formatCurrency(qt.totalCost, qt.currency)}** (${qt.status})`
    );
    return `${PRODUCT_KNOWLEDGE.quotations}\n\n**Live Quotations Summary (${quotations.length} total | ${formatCurrency(totalQuoted)} quoted | ${formatCurrency(approvedTotal)} approved):**\n${lines.length ? lines.join('\n') : 'No quotations created yet.'}`;
  }

  if (q.includes('project') || q.includes('cost') || q.includes('budget') || q.includes('kanban') || q.includes('task')) {
    const lines = projects.slice(0, 6).map(
      (p) =>
        `• **${p.projectCode} — ${p.name}** (${p.customerId?.companyName || 'Unassigned'}): **${formatCurrency(p.projectCost, p.currency)}** [${p.status}]`
    );
    return `${PRODUCT_KNOWLEDGE.projects}\n\n**Live Project Portfolio (${projects.length} projects | Total Cost: ${formatCurrency(totalProjectCost)}):**\n${lines.length ? lines.join('\n') : 'No projects created yet.'}`;
  }

  if (q.includes('customer') || q.includes('client')) {
    const lines = customers.slice(0, 8).map((c) => {
      const custProjects = projects.filter((p) => String(p.customerId?._id || p.customerId) === String(c._id));
      const custCost = custProjects.reduce((s, p) => s + Number(p.projectCost || 0), 0);
      return `• **${c.companyName}** (${c.country}) — ${custProjects.length} project(s), total cost **${formatCurrency(custCost)}** [${c.status}]`;
    });
    return `You currently have **${customers.length} customer(s)** in NexxFlow AI CRM:\n${lines.length ? lines.join('\n') : 'No customers created yet.'}`;
  }

  if (q.includes('revenue') || q.includes('total') || q.includes('summary') || q.includes('pipeline') || q.includes('dashboard')) {
    return `**NexxFlow Live Executive Summary:**\n• Total Customers: **${customers.length}**\n• Total Projects: **${projects.length}** (Combined Project Cost: **${formatCurrency(totalProjectCost)}**)\n• Total Quotations: **${quotations.length}** (Total Quoted: **${formatCurrency(totalQuoted)}**)\n• Approved Quotations Revenue: **${formatCurrency(approvedTotal)}** (${approvedQuotations.length} approved)\n\nAll amounts are net global B2B figures (no GST applied).`;
  }

  return `I am the **NexxFlow AI Copilot**, connected directly to your live CRM database.\n\nHere is your instant snapshot:\n• **${customers.length}** Customers\n• **${projects.length}** Projects totaling **${formatCurrency(totalProjectCost)}**\n• **${quotations.length}** Quotations totaling **${formatCurrency(totalQuoted)}** (**${formatCurrency(approvedTotal)}** Approved)\n\nYou can ask me about:\n1. *"Summarize all customers and their project costs"*\n2. *"List all quotations and approved revenue"*\n3. *"How is NexxFlow secured for global clients?"*\n4. *"Explain the quotation workflow (no GST / project-linked)"*`;
};

module.exports = { answerProductQuery };
