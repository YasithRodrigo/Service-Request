const mongoose = require('mongoose');

const serviceRequestSchema = new mongoose.Schema({
  serviceNumber: {
    type: String,
    required: [true, 'Service number is required'],
    unique: true,
    trim: true,
    index: true
  },
  node: {
    type: String,
    trim: true
  },
  issue: {
    type: String,
    trim: true
  },
  remark: {
    type: String,
    trim: true
  },
  openDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  closedDate: {
    type: Date
  },
  responsePersonMobitel: {
    type: String,
    trim: true
  },
  responsePersonHuawei: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: {
      values: ['open', 'in-progress', 'closed'],
      message: 'Status must be open, in-progress, or closed'
    },
    default: 'open',
    index: true
  },
  rcaFilePath: {
    type: String,
    trim: true
  },
  rcaFileName: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  workAroundRectification: {
    type: String,
    trim: true
  },
  createdBy: {
    type: String,
    required: true
  },
  updatedBy: {
    type: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for days open
serviceRequestSchema.virtual('daysOpen').get(function() {
  const endDate = this.closedDate || new Date();
  const startDate = this.openDate;
  return Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
});

// Index for search functionality
serviceRequestSchema.index({
  serviceNumber: 'text',
  node: 'text',
  issue: 'text',
  description: 'text'
});

// Pre-save middleware to update timestamps
serviceRequestSchema.pre('save', function(next) {
  if (this.isModified() && !this.isNew) {
    this.updatedAt = Date.now();
  }
  next();
});

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);