const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    lake: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lake',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 1200,
    },
    startsAt: { type: Date, required: true, index: true },
    meetingPoint: { type: String, required: true, trim: true, maxlength: 180 },
    capacity: { type: Number, required: true, min: 1, max: 2000 },
    attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'cancelled'],
      default: 'active',
      index: true,
    },
  },
  { timestamps: true }
);

eventSchema.index({ startsAt: 1, status: 1 });

module.exports = mongoose.model('Event', eventSchema);
