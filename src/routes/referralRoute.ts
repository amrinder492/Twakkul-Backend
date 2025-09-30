import { Router } from "express"
import verifyJWT from "../middlewares/checkJWTMiddleware.js";
import { createReferralLink, getAllReferrals, getReferralStats, getReferralStatsActivity, getReferralStatsEarnings, getTopCredits, getTopReferrals } from "../controllers/referralCotroller.js";

const referralRouter = Router();


referralRouter.route('/get-all-referrals').get( verifyJWT, getAllReferrals);

referralRouter.route('/get-top-referrals').get( verifyJWT, getTopReferrals);

referralRouter.route('/get-top-credits').get( verifyJWT, getTopCredits);

referralRouter.route('/create-refrral-link').post( verifyJWT, createReferralLink);

referralRouter.route('/get-referral-stats-earnings').get( verifyJWT, getReferralStatsEarnings);
// GET URL --  /api/referrals/get-referral-stats-earnings?start=2024-01-01&end=2024-12-31

referralRouter.route('/get-referral-stats').get( verifyJWT, getReferralStats);
// GET URL --  /api/referrals/get-referral-stats?start=2024-01-01&end=2024-12-31

referralRouter.route('/get-referral-stats-activity').get( verifyJWT, getReferralStatsActivity);
// GET URL — /api/referrals/stats?start=2024-07-01&end=2025-06-30


// referralRouter.route('/get-referral-stats').get( getReferralStats);





export default referralRouter;