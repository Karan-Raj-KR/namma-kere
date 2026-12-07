const mongoose = require('mongoose');

const REPORT_CATEGORIES = ['sewage', 'froth', 'garbage', 'encroachment', 'fishkill', 'other'];
const REPORT_STATUSES = ['open', 'verified', 'in_progress', 'resolved', 'rejected'];
const REPORT_SEVERITIES = ['low', 'medium', 'high'];
const ACTIVE_STATUSES = ['open', 'verified', 'in_progress'];

const updateSchema = new mongoose.Schema(
  {
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: REPORT_STATUSES, required: true },
    note: { type: String, trim: true, maxlength: 600, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    lake: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lake',
      required: true,
      index: true,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: { type: String, enum: REPORT_CATEGORIES, required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 8, maxlength: 120 },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 2000,
    },
    severity: { type: String, enum: REPORT_SEVERITIES, default: 'medium', index: true },
    status: {
      type: String,
      enum: REPORT_STATUSES,
      default: 'open',
      index: true,
    },
    landmark: { type: String, trim: true, maxlength: 140, default: '' },
    photo: { type: String, default: '' },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    updates: { type: [updateSchema], default: [] },
  },
  { timestamps: true }
);

reportSchema.index({ lake: 1, status: 1, createdAt: -1 });
reportSchema.index({ status: 1, severity: 1, createdAt: 1 });
reportSchema.index({ assignedTo: 1, status: 1 });

reportSchema.statics.ACTIVE_STATUSES = ACTIVE_STATUSES;
reportSchema.statics.CATEGORIES = REPORT_CATEGORIES;
reportSchema.statics.STATUSES = REPORT_STATUSES;
reportSchema.statics.SEVERITIES = REPORT_SEVERITIES;

module.exports = mongoose.model('Report', reportSchema);
module.exports.ACTIVE_STATUSES = ACTIVE_STATUSES;
module.exports.REPORT_CATEGORIES = REPORT_CATEGORIES;
module.exports.REPORT_STATUSES = REPORT_STATUSES;
module.exports.REPORT_SEVERITIES = REPORT_SEVERITIES;
