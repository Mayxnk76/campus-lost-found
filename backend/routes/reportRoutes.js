const express = require('express');
const mongoose = require('mongoose');
const Report = require('../models/Report');

const router = express.Router();
const crypto = require('crypto');

const memoryReports = [];

const storageReady = () => mongoose.connection.readyState === 1;

const memoryReport = (body) => ({
  _id: crypto.randomBytes(12).toString('hex'),
  itemName: body.itemName.trim(),
  description: body.description.trim(),
  location: body.location.trim(),
  date: body.date,
  reportType: body.reportType,
  createdAt: new Date(),
  updatedAt: new Date(),
});

// 1. ADD REPORT - POST /api/reports
router.post('/', async (req, res) => {
  try {
    const { itemName, description, location, date, reportType } = req.body;

    // Basic validation: check that all required fields are filled
    if (
      !itemName ||
      !itemName.trim() ||
      !description ||
      !description.trim() ||
      !location ||
      !location.trim() ||
      !date ||
      !reportType
    ) {
      return res.status(400).json({
        message: 'Please fill in all required fields.',
      });
    }

    // Validate reportType value
    if (reportType !== 'Lost' && reportType !== 'Found') {
      return res.status(400).json({
        message: 'Report type must be either Lost or Found.',
      });
    }

    if (!storageReady()) {
      const report = memoryReport(req.body);
      memoryReports.unshift(report);
      return res.status(201).json({
        message: 'Report submitted successfully!',
        report,
        storage: 'temporary',
      });
    }

    // Create a new report document
    const newReport = new Report({
      itemName: itemName.trim(),
      description: description.trim(),
      location: location.trim(),
      date: date,
      reportType: reportType,
    });

    // Save the report to MongoDB
    const savedReport = await newReport.save();

    res.status(201).json({
      message: 'Report submitted successfully!',
      report: savedReport,
    });
  } catch (error) {
    console.error('Error adding report:', error.message);

    // Handle Mongoose validation errors nicely
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Please check your input details and try again.',
      });
    }

    res.status(500).json({
      message: 'Something went wrong while saving the report. Please try again.',
    });
  }
});

// 2. GET ALL REPORTS - GET /api/reports
router.get('/', async (req, res) => {
  try {
    if (!storageReady()) {
      return res.status(200).json(memoryReports);
    }

    // Get all reports from MongoDB, newest first
    const reports = await Report.find().sort({ createdAt: -1 });
    res.status(200).json(reports);
  } catch (error) {
    console.error('Error fetching reports:', error.message);
    res.status(500).json({
      message: 'Unable to load reports right now. Please try again later.',
    });
  }
});

// 3. DELETE REPORT - DELETE /api/reports/:id
router.delete('/:id', async (req, res) => {
  try {
    const reportId = req.params.id;

    if (!storageReady()) {
      const index = memoryReports.findIndex((report) => report._id === reportId);
      if (index === -1) {
        return res.status(404).json({
          message: 'Report not found.',
        });
      }

      memoryReports.splice(index, 1);
      return res.status(200).json({
        message: 'Report deleted successfully!',
        deletedId: reportId,
      });
    }

    // Check if the ID is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(reportId)) {
      return res.status(400).json({
        message: 'Invalid report ID.',
      });
    }

    // Find and delete only the selected report
    const deletedReport = await Report.findByIdAndDelete(reportId);

    if (!deletedReport) {
      return res.status(404).json({
        message: 'Report not found.',
      });
    }

    res.status(200).json({
      message: 'Report deleted successfully!',
      deletedId: reportId,
    });
  } catch (error) {
    console.error('Error deleting report:', error.message);
    res.status(500).json({
      message: 'Something went wrong while deleting the report. Please try again.',
    });
  }
});

module.exports = router;
