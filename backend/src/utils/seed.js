require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Customer = require('../models/Customer');
const Project = require('../models/Project');
const Quotation = require('../models/Quotation');

const seed = async () => {
  await connectDB();

  const existingAdmin = await User.findOne({ email: 'admin@gennexx.com' });
  if (existingAdmin) {
    console.log('[SEED] Admin account already exists. Skipping.');
    process.exit(0);
  }

  const orgId = new mongoose.Types.ObjectId();

  const admin = await User.create({
    name: 'Ragavendran Selladurai',
    email: 'admin@gennexx.com',
    password: 'NexxFlow@2026!',
    role: 'admin',
    organizationName: 'GenNexx Global Private Limited',
    organizationId: orgId,
  });

  const c1 = await Customer.create({
    organizationId: orgId,
    companyName: 'Apex Meridian Technologies',
    contactName: 'Daniel Carter',
    email: 'd.carter@apexmeridian.com',
    phone: '+1 415 555 0194',
    country: 'United States',
    status: 'Active',
    notes: 'Enterprise SaaS partner in San Francisco.',
    createdBy: admin._id,
  });

  const c2 = await Customer.create({
    organizationId: orgId,
    companyName: 'Nordic Freight Systems',
    contactName: 'Elena Lindqvist',
    email: 'elena@nordicfreight.eu',
    phone: '+46 8 555 0142',
    country: 'Sweden',
    status: 'Active',
    notes: 'Logistics modernization client requiring multi-phase delivery.',
    createdBy: admin._id,
  });

  const p1 = await Project.create({
    organizationId: orgId,
    customerId: c1._id,
    projectCode: 'PRJ-2026-001',
    name: 'AI Customer Intelligence Platform',
    description: 'End-to-end LLM pipeline and executive analytics dashboard.',
    projectCost: 48000,
    currency: 'USD',
    status: 'Active',
    createdBy: admin._id,
  });

  const p2 = await Project.create({
    organizationId: orgId,
    customerId: c1._id,
    projectCode: 'PRJ-2026-002',
    name: 'Global Web Portal Redesign',
    description: 'Next-gen React enterprise portal with SSO integration.',
    projectCost: 22500,
    currency: 'USD',
    status: 'Proposed',
    createdBy: admin._id,
  });

  const p3 = await Project.create({
    organizationId: orgId,
    customerId: c2._id,
    projectCode: 'PRJ-2026-003',
    name: 'Odoo ERP Supply Chain Integration',
    description: 'Custom inventory, purchase, and vendor billing automation.',
    projectCost: 36000,
    currency: 'EUR',
    status: 'Approved',
    createdBy: admin._id,
  });

  await Quotation.create([
    {
      organizationId: orgId,
      quotationNumber: 'QT-2026-0001',
      customerId: c1._id,
      projectId: p1._id,
      title: 'Proposal: AI Customer Intelligence Platform',
      currency: 'USD',
      items: [
        { title: 'Architecture & Security Design', description: 'Zero-trust API & tenant schema', cost: 12000 },
        { title: 'AI Pipeline & Copilot Engine', description: 'Context-aware reasoning integration', cost: 24000 },
        { title: 'QA, Load Testing & Cloud Deployment', description: 'Production rollout & handover', cost: 12000 },
      ],
      totalCost: 48000,
      status: 'Approved',
      createdBy: admin._id,
    },
    {
      organizationId: orgId,
      quotationNumber: 'QT-2026-0002',
      customerId: c1._id,
      projectId: p2._id,
      title: 'Proposal: Global Web Portal Redesign',
      currency: 'USD',
      items: [
        { title: 'UI/UX Design System', description: 'Enterprise responsive Figma system', cost: 7500 },
        { title: 'Frontend Engineering & SSO', description: 'React + OAuth2 enterprise build', cost: 15000 },
      ],
      totalCost: 22500,
      status: 'Sent',
      createdBy: admin._id,
    },
    {
      organizationId: orgId,
      quotationNumber: 'QT-2026-0003',
      customerId: c2._id,
      projectId: p3._id,
      title: 'Proposal: Odoo ERP Supply Chain Integration',
      currency: 'EUR',
      items: [
        { title: 'Workflow Discovery & Mapping', description: 'Cross-border freight requirements', cost: 8000 },
        { title: 'Odoo Module Implementation', description: 'Inventory & Purchase automation', cost: 28000 },
      ],
      totalCost: 36000,
      status: 'Approved',
      createdBy: admin._id,
    },
  ]);

  console.log('[SEED] Successfully seeded enterprise demo workspace!');
  console.log('[SEED] Login -> admin@gennexx.com | Password -> NexxFlow@2026!');
  process.exit(0);
};

seed().catch((err) => {
  console.error('[SEED ERROR]', err);
  process.exit(1);
});
