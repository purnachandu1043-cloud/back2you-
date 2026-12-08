
import mongoose from 'mongoose';
import FoundReport from '../models/FoundReport.js';

const formatSafeReport = (report) => ({
    id: report._id,
    user: report.user,
    itemName: report.itemName,
    description: report.description,
    category: report.category,
    imageUrl: report.imageUrl,
    location: report.location,
    dateFound: report.dateFound,
    status: report.status,
    createdAt: report.createdAt,
    updatedAt: report.updatedAt,
});

/**
 * Create a new found item report for the authenticated user.
 */
export const createFoundReport = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const { itemName, description, category, imageUrl, location, dateFound, hiddenDetails } =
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
            !dateFound
        ) {
            return res.status(400).json({
                message: 'Please provide itemName, description, category, location, and dateFound',
            });
        }

        const isValidDateInput =
            typeof dateFound === 'string' || typeof dateFound === 'number' || dateFound instanceof Date;
        const parsedDate = isValidDateInput ? new Date(dateFound) : new Date(NaN);

        if (Number.isNaN(parsedDate.getTime())) {
            return res.status(400).json({ message: 'Please provide a valid dateFound value' });
        }

        const reportData = {
            user: req.user,
            itemName: itemName.trim(),
            description: description.trim(),
            category: category.trim(),
            location: location.trim(),
            dateFound: parsedDate,
        };

        if (typeof imageUrl === 'string' && imageUrl.trim()) {
            reportData.imageUrl = imageUrl.trim();
        }

        if (typeof hiddenDetails === 'string' && hiddenDetails.trim()) {
            reportData.hiddenDetails = hiddenDetails.trim();
        }

        const report = await FoundReport.create(reportData);

        return res.status(201).json({
            message: 'Found report created successfully',
            report: formatSafeReport(report),
        });
    } catch (error) {
        console.error('Create found report error:', error.message);
        return res.status(500).json({ message: 'Server error while creating found report' });
    }
};

/**
 * Retrieve all active found reports ordered newest first.
 */
export const getAllFoundReports = async (req, res) => {
    try {
        const reports = await FoundReport.find({ status: 'active' })
            .select('-hiddenDetails')
            .sort({ createdAt: -1 });

        return res.status(200).json({ reports });
    } catch (error) {
        console.error('Get all found reports error:', error.message);
        return res.status(500).json({ message: 'Server error while fetching found reports' });
    }
};

/**
 * Retrieve a single found report by ID.
 */
export const getFoundReportById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid found report ID' });
        }

        const report = await FoundReport.findById(id).select('-hiddenDetails');

        if (!report) {
            return res.status(404).json({ message: 'Found report not found' });
        }

        return res.status(200).json({ report });
    } catch (error) {
        console.error('Get found report by ID error:', error.message);
        return res.status(500).json({ message: 'Server error while fetching found report' });
    }
};

/**
 * Retrieve found reports belonging to the authenticated user, newest first.
 */
export const getMyFoundReports = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const reports = await FoundReport.find({ user: req.user })
            .select('-hiddenDetails')
            .sort({ createdAt: -1 });

        return res.status(200).json({ reports });
    } catch (error) {
        console.error('Get my found reports error:', error.message);
        return res.status(500).json({ message: 'Server error while fetching your found reports' });
    }
};
