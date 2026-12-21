const mongoose = require('mongoose');

// Clean global B2B line item: NO Quantity, NO Monthly/One-Time toggle, NO GST
const lineItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    cost: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const quotationSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    quotationNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 40,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      index: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    currency: {
      type: String,
      enum: ['USD', 'EUR', 'GBP', 'INR', 'AED', 'SGD'],
      default: 'USD',
    },
    items: {
      type: [lineItemSchema],
      validate: [(arr) => arr.length > 0, 'At least one line item is required'],
    },
    totalCost: {
      type: Number,
      required: true,
      min: 0,
    },
    validUntil: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['Draft', 'Sent', 'Approved', 'Rejected'],
      default: 'Draft',
    },
    terms: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: 'All deliverables will commence upon written approval and project kickoff.',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

quotationSchema.index({ organizationId: 1, quotationNumber: 1 }, { unique: true });

module.exports = mongoose.model('Quotation', quotationSchema);
