import mongoose from 'mongoose';
import LostReport from '../models/LostReport.js';

const formatSafeReport = (report) => ({
  id: report._id,
  user: report.user,
  itemName: report.itemName,
  description: report.description,
  category: report.category,
  imageUrl: report.imageUrl,
  location: report.location,
  dateLost: report.dateLost,
  status: report.status,
  createdAt: report.createdAt,
  updatedAt: report.updatedAt,
});

/**
 * Create a new lost item report for the authenticated user.
 */
export const createLostReport = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const { itemName, description, category, imageUrl, location, dateLost, hiddenDetails } =
      req.body;

    if (
      typeof itemName !== 'string' ||
      typeof description !== 'string' ||
      typeof category !== 'string' ||
      typeof location !== 'string' ||
      !itemName.trim() ||
      !description.trim() ||
      !category.trim() ||
      !location.trim() ||
      !dateLost
    ) {
      return res.status(400).json({
        message: 'Please provide itemName, description, category, location, and dateLost',
      });
    }

    const isValidDateInput =
      typeof dateLost === 'string' || typeof dateLost === 'number' || dateLost instanceof Date;
    const parsedDate = isValidDateInput ? new Date(dateLost) : new Date(NaN);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Please provide a valid dateLost value' });
    }

    const reportData = {
      user: req.user,
      itemName: itemName.trim(),
      description: description.trim(),
      category: category.trim(),
      location: location.trim(),
      dateLost: parsedDate,
    };

    if (typeof imageUrl === 'string' && imageUrl.trim()) {
      reportData.imageUrl = imageUrl.trim();
    }

    if (typeof hiddenDetails === 'string' && hiddenDetails.trim()) {
      reportData.hiddenDetails = hiddenDetails.trim();
    }

    const report = await LostReport.create(reportData);

    return res.status(201).json({
      message: 'Lost report created successfully',
      report: formatSafeReport(report),
    });
  } catch (error) {
    console.error('Create lost report error:', error.message);
    return res.status(500).json({ message: 'Server error while creating lost report' });
  }
};

/**
 * Retrieve all active lost reports ordered newest first.
 */
export const getAllLostReports = async (req, res) => {
  try {
    const reports = await LostReport.find({ status: 'active' })
      .select('-hiddenDetails')
      .sort({ createdAt: -1 });

    return res.status(200).json({ reports });
  } catch (error) {
    console.error('Get all lost reports error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching lost reports' });
  }
};

/**
 * Retrieve a single lost report by ID.
 */
export const getLostReportById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid lost report ID' });
    }

    const report = await LostReport.findById(id).select('-hiddenDetails');

    if (!report) {
      return res.status(404).json({ message: 'Lost report not found' });
    }

    return res.status(200).json({ report });
  } catch (error) {
    console.error('Get lost report by ID error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching lost report' });
  }
};

/**
 * Retrieve lost reports belonging to the authenticated user, newest first.
 */
export const getMyLostReports = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const reports = await LostReport.find({ user: req.user })
      .select('-hiddenDetails')
      .sort({ createdAt: -1 });

    return res.status(200).json({ reports });
  } catch (error) {
    console.error('Get my lost reports error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching your lost reports' });
  }
};
