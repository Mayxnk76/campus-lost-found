const mongoose = require('mongoose');

// Schema defines the structure and rules for each Lost & Found report
const reportSchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    reportType: {
      type: String,
      required: [true, 'Report type is required'],
      enum: {
        values: ['Lost', 'Found'],
        message: 'Report type must be either Lost or Found',
      },
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

// Create and export the Report model
const Report = mongoose.model('Report', reportSchema);

module.exports = Report;
