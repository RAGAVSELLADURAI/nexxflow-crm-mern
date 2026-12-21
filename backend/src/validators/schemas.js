const { z } = require('zod');

const objectIdRegex = /^[a-f\d]{24}$/i;
const currencyEnum = z.enum(['USD', 'EUR', 'GBP', 'INR', 'AED', 'SGD']);

const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(150),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(/[A-Z]/, 'Password must contain an uppercase letter')
      .regex(/[0-9]/, 'Password must contain a number'),
    organizationName: z.string().trim().min(2).max(150).optional(),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
  }),
});

const customerSchema = z.object({
  body: z.object({
    companyName: z.string().trim().min(2).max(150),
    contactName: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(150),
    phone: z.string().trim().max(40).optional().default(''),
    country: z.string().trim().max(80).optional().default('Global'),
    status: z.enum(['Active', 'Prospect', 'Inactive']).optional().default('Active'),
    notes: z.string().trim().max(1000).optional().default(''),
  }),
});

const projectSchema = z.object({
  body: z.object({
    customerId: z.string().regex(objectIdRegex, 'Valid customer is required'),
    projectCode: z.string().trim().min(2).max(30).optional(),
    name: z.string().trim().min(2).max(160),
    description: z.string().trim().max(1000).optional().default(''),
    projectCost: z.coerce.number().min(0, 'Project cost must be 0 or greater'),
    currency: currencyEnum.optional().default('USD'),
    status: z.enum(['Proposed', 'Approved', 'Active', 'Completed', 'On Hold']).optional().default('Proposed'),
    startDate: z.string().nullable().optional(),
    endDate: z.string().nullable().optional(),
  }),
});

const quotationSchema = z.object({
  body: z.object({
    customerId: z.string().regex(objectIdRegex, 'Valid customer is required'),
    projectId: z.string().regex(objectIdRegex, 'Valid project is required'),
    title: z.string().trim().min(2).max(200),
    currency: currencyEnum.optional().default('USD'),
    validUntil: z.string().nullable().optional(),
    status: z.enum(['Draft', 'Sent', 'Approved', 'Rejected']).optional().default('Draft'),
    terms: z.string().trim().max(2000).optional(),
    items: z
      .array(
        z.object({
          title: z.string().trim().min(1, 'Line item title is required').max(200),
          description: z.string().trim().max(600).optional().default(''),
          cost: z.coerce.number().min(0, 'Cost must be 0 or greater'),
        })
      )
      .min(1, 'At least one deliverable item is required'),
  }),
});

const copilotSchema = z.object({
  body: z.object({
    question: z.string().trim().min(1).max(1500),
  }),
});

module.exports = {
  registerSchema,
  loginSchema,
  customerSchema,
  projectSchema,
  quotationSchema,
  copilotSchema,
};
