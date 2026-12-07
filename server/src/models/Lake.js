const mongoose = require('mongoose');
const { slugify } = require('../utils/text');

const lakeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Lake name is required'],
      trim: true,
      maxlength: 120,
    },
    slug: { type: String, unique: true, index: true },
    area: { type: String, required: true, trim: true, maxlength: 120 },
    ward: { type: String, trim: true, maxlength: 80, default: '' },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 1200,
    },
    coords: {
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 },
    },
    official: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
  },
  { timestamps: true }
);

lakeSchema.pre('validate', function makeSlug(next) {
  if (!this.slug && this.name) this.slug = slugify(this.name);
  next();
});

module.exports = mongoose.model('Lake', lakeSchema);
