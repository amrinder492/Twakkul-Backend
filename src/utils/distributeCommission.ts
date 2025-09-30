import mongoose from "mongoose";
import User from "../models/userModel.js";
import Commission from "../models/commissionModel.js";
import { ReferralTypes } from "../types.js";

const COMMISSION_TIERS = [0.10, 0.07, 0.05, 0.03, 0.01]; // 5 levels

export async function distributeCommission(userId: string, property_transaction_id: string, amount: number) {

  // userId -- the ID of the user who made the transaction
  // referrer -- the user who referred the userId

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    let currentUser = await User.findById(userId).populate('referred_by').session(session);
    const commissions: {
      userId: string;
      level: number;
      amount: number;
      commissionId: string;
    }[] = [];

    for (let level = 0; level < COMMISSION_TIERS.length && currentUser?.referred_by; level++) {
      const referrer = await User.findById(currentUser.referred_by).session(session);
      if (!referrer) break;

      const commissionAmount = amount * COMMISSION_TIERS[level];

      // Create commission document
      const [commissionDoc] = await Commission.create([{
        main_userId: userId,                      // Buyer (user who triggered this whole commission)
        from_userId: currentUser._id,             // The person who was referred by this referrer
        to_userId: referrer._id,                  // Referrer receiving this commission
        property_transaction_id: property_transaction_id,
        amount: commissionAmount,
        level: level + 1,
        description: `Level ${level + 1} commission from user ${userId}`,
      }], { session });

      // Update total commission
      referrer.total_commission += commissionAmount;

      // Update earned commission history
      referrer.earned_commission_history.push({
        commission_id: commissionDoc._id
      });

      // Update or insert referral entry
      const referralIndex = referrer.referrals.findIndex((ref: ReferralTypes) =>
        ref.user_id?.toString() === currentUser._id.toString()
      );

      if (referralIndex > -1) {
        // Update existing referral entry
        referrer.referrals[referralIndex].referral_commission += commissionAmount;
      } else {
        // Insert new referral entry
        referrer.referrals.push({
          user_id: currentUser._id,
          referral_commission: commissionAmount,
          referral_credit: 0,
          date: new Date()
        });
      }

      // Save referrer updates
      await referrer.save({ session });

      // Record commission info
      commissions.push({
        userId: referrer._id.toString(),
        level: level + 1,
        amount: commissionAmount,
        commissionId: commissionDoc._id.toString()
      });

      currentUser = referrer;
    }

    await session.commitTransaction();
    session.endSession();
    return commissions;

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Commission distribution failed:", error);
    throw new Error("Commission distribution failed");
  }
}

