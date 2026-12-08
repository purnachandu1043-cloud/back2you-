
import LostReport from '../models/LostReport.js';
import FoundReport from '../models/FoundReport.js';
import Match from '../models/Match.js';
import { evaluateMatch } from '../agents/matchingAgent.js';

// Find and save potential matches.
export const findMatches = async (req, res) => {
    try {
        const lostReports = await LostReport.find({ status: 'active' });
        const foundReports = await FoundReport.find({ status: 'active' });

        const savedMatches = [];

        for (const lost of lostReports) {
            for (const found of foundReports) {

                // Do not match a user's own lost and found reports.
                if (lost.user.toString() === found.user.toString()) {
                    continue;
                }

                const result = evaluateMatch(lost, found);

                // Save only potential matches.
                if (result.score >= 50) {
                    const match = await Match.findOneAndUpdate(
                        {
                            lostReport: lost._id,
                            foundReport: found._id,
                        },
                        {
                            $set: {
                                score: result.score,
                                evidence: result.evidence,
                                status: result.status,
                                verificationQuestions: result.verificationQuestions,
                            },
                        },
                        {
                            new: true,
                            upsert: true,
                            runValidators: true,
                        }
                    );

                    savedMatches.push(match);
                }
            }
        }

        return res.status(200).json({
            message: 'Matching completed successfully',
            totalMatches: savedMatches.length,
            matches: savedMatches,
        });

    } catch (error) {
        console.error('Find matches error:', error.message);
        return res.status(500).json({
            message: 'Server error while finding matches',
        });
    }
};

// Get matches belonging to the logged-in user.
export const getMyMatches = async (req, res) => {
    try {
        const matches = await Match.find({
            status: { $in: ['potential', 'verified'] },
            $or: [
                {
                    lostReport: {
                        $in: await LostReport.find({ user: req.user }).distinct('_id'),
                    },
                },
                {
                    foundReport: {
                        $in: await FoundReport.find({ user: req.user }).distinct('_id'),
                    },
                },
            ],
        })
            .populate('lostReport')
            .populate('foundReport')
            .sort({ score: -1 });

        return res.status(200).json({ matches });

    } catch (error) {
        console.error('Get my matches error:', error.message);
        return res.status(500).json({
            message: 'Server error while fetching matches',
        });
    }
};
