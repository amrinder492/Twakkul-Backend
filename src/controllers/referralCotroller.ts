import Commission from "../models/commissionModel.js";
import Credit from "../models/creditModel.js";
import User from "../models/userModel.js";
import { PurchasedPropertyTypes, PurchaseStatsByMonthTypes, Referral, ReferralLink, ReferralTypes, ShareReferralLinkTypes, UserWithReferrals } from "../types.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { groupByYearMonth } from "../utils/helperFc.js";



// For get-all-referrals Route 
const getAllReferrals = asyncHandler(async (req, res) => {
    // const referrals = await User.findById(req?.user?._id)
    const referrals = await User.findById('682b28c6fd00a9de0ee96b58')
        .populate({
            path: 'referrals.user_id',
            select: 'email name address avatar'  // Only these fields will be returned
        });

    return res.status(200).json(new ApiResponse(200, referrals?.referrals, "All referrals fetched successfully"));

})

// For get-top-referrals Route 
const getTopReferrals = asyncHandler(async (req, res) => {
    const { start, end } = req.query;

    const startDate = start ? new Date(start as string) : new Date(new Date().setFullYear(new Date().getFullYear() - 1));
    const endDate = end ? new Date(end as string) : new Date(); // Default to now

    const user = await User.findById(req?.user?._id)
        // const user = await User.findById('682b28c6fd00a9de0ee96b58')
        .populate({
            path: 'referrals.user_id',
            select: 'email name address avatar'  // Only these fields will be returned
        });

    const referrals = (user as UserWithReferrals)?.referrals || [];

    // Filter by date range
    const filteredReferrals = referrals.filter(referral => {
        const date = new Date(referral.date);
        return (
            date >= startDate &&
            date <= endDate &&
            (referral.referral_commission || 0) > 0
        );
    });

    // Sort by referral_commission and take top 5
    const topReferrals = filteredReferrals
        .sort((a, b) => (b.referral_commission || 0) - (a.referral_commission || 0))
    // .slice(0, 5);

    return res.status(200).json(new ApiResponse(200, topReferrals, "All top referrals fetched successfully"));
});

// For get-top-referrals Route 
const getTopCredits = asyncHandler(async (req, res) => {
    const { start, end } = req.query;

    const startDate = start ? new Date(start as string) : new Date(new Date().setFullYear(new Date().getFullYear() - 1));
    const endDate = end ? new Date(end as string) : new Date(); // Default to now

    const user = await User.findById(req?.user?._id)
        // const user = await User.findById('682b28c6fd00a9de0ee96b58')
        .populate({
            path: 'referrals.user_id',
            select: 'email name address avatar'  // Only these fields will be returned
        });

    const referrals = (user as UserWithReferrals)?.referrals || [];

    // Filter by date range
    const filteredReferrals = referrals.filter(referral => {
        const date = new Date(referral.date);
        return (
            date >= startDate &&
            date <= endDate &&
            (referral.referral_credit || 0) > 0
        );
    });

    // Sort by referral_commission and take top 5
    const topReferrals = filteredReferrals
        .sort((a, b) => (b.referral_commission || 0) - (a.referral_commission || 0))
    // .slice(0, 5);

    return res.status(200).json(new ApiResponse(200, topReferrals, "All top referrals fetched successfully"));
});

// For create-refrral-link Route 
const createReferralLink = asyncHandler(async (req, res) => {
    const { url, link_id } = req.body
    if (!url || !link_id) {
        return res.status(400).json(new ApiError(400, 'URL and Link ID are required'));
    }
    const user = await User.findById(req?.user?._id)

    user.share_referral_link = user.share_referral_link || [];

    const existingLink: ReferralLink | undefined = (user.share_referral_link as ReferralLink[]).find((link: ReferralLink) => link.link_id === link_id);

    if (existingLink) {
        return res.status(400).json(new ApiError(400, 'Link ID already exists'));
    }
    user.share_referral_link.unshift({ url, link_id });
    await user.save({ validateBeforeSave: false });
    return res.status(200).json(new ApiResponse(200, user.share_referral_link, 'Referral link created successfully'));
})


// For get referral stats earnings
const getReferralStatsEarnings = asyncHandler(async (req, res) => {
    const { start, end } = req.query;

    const startDate = start ? new Date(start as string) : new Date(new Date().setFullYear(new Date().getFullYear() - 1));
    const endDate = end ? new Date(end as string) : new Date(); // Default to now

    const earnsCommission = await Commission.aggregate([
        {
            $match: {
                to_userId: req?.user?._id,
                createdAt: {
                    $gte: startDate,
                    $lte: endDate,
                }
            }
        },
        {
            $sort: { '_id.year': 1, '_id.month': 1 }
        },
        {
            $group: {
                _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                total_commission: { $sum: '$amount' }
            }
        },
        {
            $project: {
                year: { $toString: "$_id.year" },
                month: { $toString: "$_id.month" },
                totalCommission: 1,
                _id: 0,
            }
        }
    ]);

    const earnsCredit = await Credit.aggregate([
        {
            $match: {
                to_userId: req?.user?._id,
                createdAt: {
                    $gte: startDate,
                    $lte: endDate,
                }
            }
        },
        {
            $sort: { '_id.year': 1, '_id.month': 1 }
        },
        {
            $group: {
                _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                totalCredit: { $sum: '$amount' }
            }
        },
        {
            $project: {
                year: { $toString: "$_id.year" },
                month: { $toString: "$_id.month" },
                totalCredit: 1,
                _id: 0,
            }
        }
    ]);

    const user = await User.findById(req?.user?._id)
        .populate('referrals.user_id')

    // Compute purchase stats per month
    const purchaseStatsByMonth: PurchaseStatsByMonthTypes = {};

    const referralIds = user?.referrals.map((r: ReferralTypes) => r.user_id);
    const referredUsers = await User.find({ _id: { $in: referralIds } }).populate("purchased_property");

    referredUsers.forEach(ref => {
        const purchases = ref.purchased_property || [];
        purchases.forEach((p: PurchasedPropertyTypes) => {
            if (!p?.property_price || !p?.purchase_date) return;

            const date = new Date(p.purchase_date);
            const year = date.getFullYear().toString();
            const month = (date.getMonth() + 1).toString();
            const key = `${year}-${month}`;

            if (!purchaseStatsByMonth[key]) {
                purchaseStatsByMonth[key] = {
                    year,
                    month,
                    totalPurchaseValue: 0,
                    totalPurchaseCount: 0
                };
            }

            purchaseStatsByMonth[key].totalPurchaseValue += p.property_price;
            purchaseStatsByMonth[key].totalPurchaseCount += 1;
        });
    });

    Object.values(purchaseStatsByMonth).forEach(stat => {
        stat.averagePurchaseValue = stat.totalPurchaseCount > 0
            ? stat.totalPurchaseValue / stat.totalPurchaseCount
            : 0;
    });

    // Merge all data into a single object per month
    const combinedMap: { [key: string]: any } = {};

    earnsCommission.forEach(item => {
        const key = `${item.year}-${item.month}`;
        combinedMap[key] = {
            year: item.year,
            month: item.month,
            totalCommission: item.totalCommission,
            totalCredit: 0,
            averagePurchaseValue: 0
        };
    });

    earnsCredit.forEach(item => {
        const key = `${item.year}-${item.month}`;
        if (!combinedMap[key]) {
            combinedMap[key] = {
                year: item.year,
                month: item.month,
                totalCommission: 0,
                totalCredit: item.totalCredit,
                averagePurchaseValue: 0
            };
        } else {
            combinedMap[key].totalCredit = item.totalCredit;
        }
    });

    Object.values(purchaseStatsByMonth).forEach(item => {
        const key = `${item.year}-${item.month}`;
        if (!combinedMap[key]) {
            combinedMap[key] = {
                year: item.year,
                month: item.month,
                totalCommission: 0,
                totalCredit: 0,
                averagePurchaseValue: item.averagePurchaseValue
            };
        } else {
            combinedMap[key].averagePurchaseValue = item.averagePurchaseValue;
        }
    });

    // Convert map to sorted array
    const combinedResult = Object.values(combinedMap).sort((a, b) => {
        const aDate = new Date(`${a.year}-${a.month.padStart(2, '0')}`);
        const bDate = new Date(`${b.year}-${b.month.padStart(2, '0')}`);
        return aDate.getTime() - bDate.getTime();
    });

    // Calculate overall totals
    let totalCommission = 0;
    let totalCredit = 0;
    let totalPurchaseValue = 0;
    let totalPurchaseCount = 0;

    combinedResult.forEach(item => {
        totalCommission += item.totalCommission || 0;
        totalCredit += item.totalCredit || 0;

        if (item.averagePurchaseValue && item.averagePurchaseValue > 0) {
            const count = purchaseStatsByMonth[`${item.year}-${item.month}`]?.totalPurchaseCount || 0;
            totalPurchaseValue += item.averagePurchaseValue * count;
            totalPurchaseCount += count;
        }
    });

    const totalAveragePurchaseValue = totalPurchaseCount > 0
        ? totalPurchaseValue / totalPurchaseCount
        : 0;

    const totalEarnings = totalCommission + totalCredit;

    return res.status(200).json(new ApiResponse(200, {
        monthlyBreakdown: combinedResult,
        totals: {
            totalCommission,
            totalCredit,
            totalEarnings,
            totalAveragePurchaseValue,
        }
    }, "Referral statistics fetched successfully"));
});


// For get Referrals
const getReferralStats = asyncHandler(async (req, res) => {
    const userId = req?.user?.id

    const user = await User.findById(userId).lean();
    if (!user || Array.isArray(user)) {
        return res.status(404).json(new ApiError(404, "User not found"));
    };

    const { start, end } = req.query;

    const startDate = start
        ? new Date(start as string)
        : new Date(new Date().setFullYear(new Date().getFullYear() - 1));

    const endDate = end
        ? new Date(end as string)
        : new Date();


    const quarterMap: Record<string, {
        year: string;
        startDate: Date;
        endDate: Date;
        quarter: string;
        totalReferrals: number;
        awaitingSignUp: number;
        signedUpNoPurchase: number;
        signedUpMadePurchase: number;
    }> = {};

    //  Process direct referrals
    (user.referrals || []).forEach((ref: ReferralTypes) => {

        const date = new Date(ref.date); // or refUser.date
        if (date < startDate || date > endDate) return;
        const year = date.getFullYear();
        const quarter = Math.floor(date.getMonth() / 3) + 1;
        const key = `${year}-Q${quarter}`;

        if (!quarterMap[key]) {
            const quarterStart = new Date(year, (quarter - 1) * 3, 1);
            const quarterEnd = new Date(year, quarter * 3, 0, 23, 59, 59, 999);

            quarterMap[key] = {
                year: year.toString(),
                quarter: `Q${quarter}`,
                startDate: quarterStart,
                endDate: quarterEnd,
                totalReferrals: 0,
                awaitingSignUp: 0,
                signedUpNoPurchase: 0,
                signedUpMadePurchase: 0
            };
        }

        quarterMap[key].totalReferrals += 1;

        if (ref.referral_commission > 0) {
            quarterMap[key].signedUpMadePurchase += 1;
        } else {
            quarterMap[key].signedUpNoPurchase += 1;
        }
    });

    //  Process share_referral_link -> user_from_this_link (awaiting signups)
    (user.share_referral_link || []).forEach((link: ShareReferralLinkTypes) => {
        (link.user_from_this_link || []).forEach((ref) => {

            const date = new Date(ref.date); // or refUser.date
            if (date < startDate || date > endDate) return;
            const year = date.getFullYear();
            const quarter = Math.floor(date.getMonth() / 3) + 1;
            const key = `${year}-Q${quarter}`;

            if (!quarterMap[key]) {
                const quarterStart = new Date(year, (quarter - 1) * 3, 1);
                const quarterEnd = new Date(year, quarter * 3, 0, 23, 59, 59, 999);

                quarterMap[key] = {
                    year: year.toString(),
                    quarter: `Q${quarter}`,
                    startDate: quarterStart,
                    endDate: quarterEnd,
                    totalReferrals: 0,
                    awaitingSignUp: 0,
                    signedUpNoPurchase: 0,
                    signedUpMadePurchase: 0
                };
            }

            quarterMap[key].totalReferrals += 1;
            quarterMap[key].awaitingSignUp += 1;
        });
    });

    const finalStats = Object.values(quarterMap).sort((a, b) =>
        `${a.year}-${a.quarter}`.localeCompare(`${b.year}-${b.quarter}`)
    );

    // Only keep quarters for a single year (based on startDate)
    const targetYear = startDate.getFullYear().toString();
    const filteredStats = finalStats.filter(stat => stat.year === targetYear).slice(0, 4);


    return res.status(200).json(new ApiResponse(200, filteredStats, ""))
});


// For get Referral Stats Activity
const getReferralStatsActivity = asyncHandler(async (req, res) => {   // date pending 

    const endDate = new Date();
    const startDate = new Date(endDate);
    startDate.setFullYear(endDate.getFullYear() - 1); // 1 year ago

    const user = await User.findById(req?.user?.$_id).lean();

    if (!user || Array.isArray(user)) {
        return res.status(404).json(new ApiError(404, "User not found"));
    };

    const shareDates = user.share_referral_link
        .map((link: ShareReferralLinkTypes) => new Date(link.date))
        .filter((date: Date) => date >= startDate && date <= endDate)

    const referralDates = user.share_referral_link.flatMap((link: ShareReferralLinkTypes) =>
        link.user_from_this_link
            .filter(entry => {
                const date = new Date(entry.date);
                return date >= startDate && date <= endDate;
            })
            .map(entry => ({ date: new Date(entry.date), user_id: entry.user_id.toString() }))
    );

    const referredUserIds = user.share_referral_link.flatMap((link: ShareReferralLinkTypes) =>
        link.user_from_this_link.map(entry => entry.user_id.toString())
    );

    const referredUsers = await User.find({ _id: { $in: referredUserIds } }, 'purchased_property');

    const conversionDates = referredUsers.flatMap(u =>
        u.purchased_property.map((p: PurchasedPropertyTypes) => new Date(p.purchase_date))
            .filter((date: Date) => date >= startDate && date <= endDate)

    );

    const sharesByMonth = groupByYearMonth(shareDates);
    const referralsByMonth = groupByYearMonth(referralDates);
    const conversionsByMonth = groupByYearMonth(conversionDates);

    const generateLast12Months = () => {
        const months = [];
        const date = new Date(startDate);

        while (date <= endDate) {
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; // used for lookups
            const monthNumber = date.getMonth() + 1; // 1–12
            months.push({ key, month: monthNumber });
            date.setMonth(date.getMonth() + 1);
        }

        return months;
    };


    const allMonths = generateLast12Months();

    // const allMonths = Array.from(new Set([
    //     ...Object.keys(sharesByMonth),
    //     ...Object.keys(referralsByMonth),
    //     ...Object.keys(conversionsByMonth)
    // ])).sort();

    const monthlyMetrics = allMonths.map(({ key, month }) => {
        const shareRate = sharesByMonth[key] || 0;
        const referrals = referralsByMonth[key] || 0;
        const conversions = conversionsByMonth[key] || 0;

        const referralSuccessRate = shareRate === 0 ? 0 : referrals / shareRate;
        const conversionRate = referrals === 0 ? 0 : conversions / referrals;
        const qualityScore = shareRate * referralSuccessRate * conversionRate;

        return {
            month, // now a number (1–12)
            shareRate,
            referralSuccessRate: Number((referralSuccessRate * 100).toFixed(2)),
            conversionRate: Number((conversionRate * 100).toFixed(2)),
            referralQualityScore: Number(qualityScore.toFixed(2))
        };
    });

    return monthlyMetrics;
});


// For get
// const getReferralStats = asyncHandler(async (req, res) =>{

// })




// For get-referral-stats
const getReferralStatsc = asyncHandler(async (req, res) => { // pending
    const userId = req?.user?.id || '682b28c6fd00a9de0ee96b58'

    const user = await User.findById(userId).lean();
    if (!user || Array.isArray(user)) {
        return res.status(200).json(new ApiError(404, "User not found"));
    }

    const referralIds = user?.referrals.map((r: ReferralTypes) => r.user_id);
    const referredUsers = await User.find({ _id: { $in: referralIds } }).populate("purchased_property");

    // const 

    let totalPurchaseValue = 0;
    let totalPurchaseCount = 0;

    console.log('totalPurchaseValue')
    referredUsers.forEach(ref => {
        const purchases = ref.purchased_property || [];
        totalPurchaseValue = purchases.reduce((total: number, p: { property_price: number }) => total + p?.property_price)
        totalPurchaseCount = purchases.filter((p: { property_price: number }) => p?.property_price > 0).length;
        // console.log('totalPurchaseValue', totalPurchaseValue)
    });

    const averagePurchaseValue = totalPurchaseCount > 0 ? totalPurchaseValue / totalPurchaseCount : 0;


    const totalReferralCommission = user.referrals.reduce(
        (sum: number, r: ReferralTypes) => sum + (r.referral_commission || 0),
        0
    );

    const totalCredits = user.total_credits || 0;
    const totalEarnings = totalCredits + totalReferralCommission;

    const ReferralsFromLinks = user.share_referral_link?.filter((e: ShareReferralLinkTypes) => e?.user_from_this_link?.length === 0)
    const ReferralsFromrReferrals = user?.referrals?.length
    const totalReferrals = (ReferralsFromLinks?.length || 0) + (ReferralsFromrReferrals || 0);

    const awaitingSignUp = ReferralsFromLinks

    const signedUpNoPurchase = user?.referrals?.filter((r: ReferralTypes) => r.referral_commission === 0)
    const signedUpMadePurchase = user?.referrals?.filter((r: ReferralTypes) => r.referral_commission > 0)

    const stats = {
        totalReferrals,
        awaitingSignUp: awaitingSignUp?.length || 0,
        signedUpNoPurchase: signedUpNoPurchase?.length || 0,
        signedUpMadePurchase: signedUpMadePurchase?.length || 0,
        totalCredits,
        totalReferralCommission,
        averagePurchaseValue,
        totalEarnings,
    };

    return res.status(200).json(new ApiResponse(200, stats, "Referral statistics fetched successfully"));
})



export {
    getAllReferrals, getTopReferrals, createReferralLink, getReferralStatsEarnings, getReferralStats, getReferralStatsActivity, getTopCredits,

}