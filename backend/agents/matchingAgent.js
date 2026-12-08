
const normalizeText = (text = '') => {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter(word => word.length > 2);
};

// Calculate similarity between two text descriptions.
const calculateSimilarity = (text1, text2) => {
    const words1 = new Set(normalizeText(text1));
    const words2 = new Set(normalizeText(text2));

    if (words1.size === 0 || words2.size === 0) {
        return 0;
    }

    const commonWords = [...words1].filter(word => words2.has(word));

    return commonWords.length / new Set([...words1, ...words2]).size;
};

// Compare a lost report with a found report.
export const evaluateMatch = (lostReport, foundReport) => {
    let score = 0;
    const evidence = [];

    // 1. Compare item categories (15 points).
    if (
        lostReport.category.toLowerCase() ===
        foundReport.category.toLowerCase()
    ) {
        score += 15;
        evidence.push('Both items belong to the same category');
    }

    // 2. Compare item names (35 points).
    const nameSimilarity = calculateSimilarity(
        lostReport.itemName,
        foundReport.itemName
    );

    score += nameSimilarity * 35;

    if (nameSimilarity >= 0.3) {
        evidence.push('Item names have similar keywords');
    }

    // 3. Compare descriptions (25 points).
    const descriptionSimilarity = calculateSimilarity(
        lostReport.description,
        foundReport.description
    );

    score += descriptionSimilarity * 25;

    if (descriptionSimilarity >= 0.2) {
        evidence.push('Item descriptions share similar details');
    }

    // 4. Compare locations (15 points).
    const locationSimilarity = calculateSimilarity(
        lostReport.location,
        foundReport.location
    );

    score += locationSimilarity * 15;

    if (locationSimilarity >= 0.3) {
        evidence.push('Reported locations are similar');
    }

    // 5. Compare dates (10 points).
    const lostDate = new Date(lostReport.dateLost);
    const foundDate = new Date(foundReport.dateFound);

    const differenceInDays = Math.abs(
        lostDate - foundDate
    ) / (1000 * 60 * 60 * 24);

    if (differenceInDays <= 3) {
        score += 10;
        evidence.push('Lost and found dates are within 3 days');
    } else if (differenceInDays <= 7) {
        score += 7;
        evidence.push('Lost and found dates are within 7 days');
    } else if (differenceInDays <= 30) {
        score += 4;
        evidence.push('Lost and found dates are within 30 days');
    }

    // Round the final score.
    score = Math.round(score);

    // Avoid suggesting matches with very different item names
    // and descriptions, even if location and date are similar.
    if (nameSimilarity < 0.2 && descriptionSimilarity < 0.15) {
        score = Math.min(score, 35);
    }

    return {
        score,
        evidence,
        status: score >= 50 ? 'potential' : 'pending',
        verificationQuestions: [
            'Can you describe a unique identifying feature of the item?',
            'Can you provide any additional detail that proves ownership?'
        ]
    };
};
