import { Request, Response } from "express";
import uuid4 from 'uuid4'
import jwt from "jsonwebtoken";
import asyncHandler from "../utils/asyncHandler.js";
import { Referral, ReferralLink, ReferralTypes, ShareReferralLinkTypes, UpdateFieldsType, UserWithReferrals } from "../types.js";
import getUserInfo from "../utils/getUserInfo.js";
import { ACCESS_TOKEN_SECRET, referral_credit_value } from "../constants.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import User from "../models/userModel.js";
import uploadOnCloud from "../utils/cloudSdk.js";
import { generateOTP } from "../utils/helperFc.js";
import { sendOTPEmail } from "../utils/sendOTPEmail.js";



// For Register Route 
const registerUser = asyncHandler(async (req: Request, res: Response) => {  // pending credits amount 
    const userData = JSON.parse(req.body.userData);
    const { fullName, email, password, role, govId, referralCode, shareLinkId } = userData
    // const { id_proof, doc_type } = req.body
    console.log(userData, req.files)

    if (!fullName || !email || !password || !role || !govId) {
        return res.status(400).json(new ApiError(400, 'All fields are required'))
    }

    // if (!id_proof || !doc_type) {
    //     return res.status(400).json(new ApiError(400, 'ID proof, document image, and document type are required'));
    // }

    // const userExist = await User.findOne({
    //     $or : [{email},{fullName}] // if you check one from email or fullName 
    // })

    const userExist = await User.findOne({ email })
    if (userExist) return res.status(409).json(new ApiError(409, "You already have an account"))

    let isValidreferralCode
    if (referralCode !== '"' && referralCode) {
        isValidreferralCode = await User.findOne({ referral_code: referralCode })
        console.log('is valid referralcode', isValidreferralCode)
        if (!isValidreferralCode) {
            return res.status(400).json(new ApiError(400, "Referral code is not valid"))
        }
    } else {
        isValidreferralCode = null
        // return res.status(400).json(new ApiError(400, "Referral code is not valid"))
    }

    // File paths
    // const avatarLocalPath = req.files?.avatar?.[0]?.path || null;
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
    const frontLocalPath = files?.frontFile?.[0]?.path || null;
    const backLocalPath = files?.backFile?.[0]?.path || null;
    const mainLocalPath = files?.passportFile?.[0]?.path || null;

    // if (!avatarLocalPath) {
    //     throw new ApiError(400, "Avatar is required")
    // }

    console.log({ frontLocalPath, backLocalPath, mainLocalPath });

    if ((!frontLocalPath || !backLocalPath) && !mainLocalPath) {
        return res.status(400).json(new ApiError(400, "Either Front & Back or Main document is required"));
    }

    // const avatar = await uploadOnCloud(avatarLocalPath)
    const frontImg = await uploadOnCloud(frontLocalPath as string)
    const backImg = await uploadOnCloud(backLocalPath as string)
    const mainImg = await uploadOnCloud(mainLocalPath as string)

    const maxAttempts = 4;
    let newReferralCode = null;

    const generateUniqueReferralCode = async () => {
        for (let i = 0; i < maxAttempts; i++) {
            const code = crypto.randomUUID().replace(/-/g, '').slice(0, 9).toUpperCase();
            const exists = await User.findOne({ referral_code: code });
            if (!exists) {
                return code;
            }
        }
        return null;
    };

    // Generate referral code
    newReferralCode = await generateUniqueReferralCode();

    if (!newReferralCode) {
        return res.status(500).json(new ApiError(400, "Something went wrong while generating referral code"));
    }

    const user = await User.create({
        fullName,
        email,
        password,
        role,
        // avatar: avatar ? null : avatar,
        referral_code: newReferralCode,
        referral_by: isValidreferralCode ? isValidreferralCode?._id : null,
        verification: {
            id_proof: govId,
            doc_image: {
                front: frontImg ? null : frontImg,
                back: backImg ? null : backImg,
                main: mainImg ? null : mainImg,
            },
        },

    })
    // console.log(user, 'User -----')
    // const createdUser = await User.findById(user._id).select(
    //     " fullName email role avatar"
    // )

    if (!user) return res.status(500).json(new ApiError(500, "Something went wrong while registering the user"))

    if (isValidreferralCode) {
        isValidreferralCode.referrals = isValidreferralCode.referrals || [];
        isValidreferralCode?.referrals?.unshift({
            user_id: user?._id,
            referral_credit: referral_credit_value
        });

        if (shareLinkId) {
            isValidreferralCode.share_referral_link = isValidreferralCode.share_referral_link || [];
            const targetLink = isValidreferralCode.share_referral_link.find((e: ShareReferralLinkTypes) => e.link_id === shareLinkId)

            if (targetLink) {
                targetLink.user_from_this_link = targetLink.user_from_this_link || [];
                targetLink.user_from_this_link.unshift({ user_id: user._id });
            }
        }

        await isValidreferralCode.save();
    };

    return res.status(201).json(new ApiResponse(201, {}, "User registered successfully"))
});


// For loginUser Route 
const loginUser = asyncHandler(async (req: Request, res: Response) => {  // online checking is pending
    console.log(' loginUser Route ')
    const { email, password } = req.body;

    // Validate input fields
    if (!email || !password) {
        return res.status(400).json(new ApiError(400, 'Email and password are required'));
    }

    // Check if user exists
    const user = await User.findOne({ email }).select("avatar fullName email role _id +password referral_code login_history");

    if (!user) {
        return res.status(404).json(new ApiError(404, 'Invalid email'));
    }
    // Compare passwords
    const isMatch = await user.isPasswordCorrect(password)

    if (!isMatch) {
        return res.status(400).json(new ApiError(400, 'Invalid password'));
    }
    // console.log("--- user:", user);
    // console.log("early Before login_history:", user?.login_history);

    const userInfo = await getUserInfo(req)

    const session_id = uuid4()
    // Generate JWT token
    const accesToken = await user.generateAccessToken(session_id)
    const refreshToken = await user.generateRefreshToken()
    const session = {
        session_id: session_id,
        ip: userInfo?.ip,
        browser: userInfo?.browser,
        os: userInfo?.os,
        location: userInfo?.location || null,
        refresh_token: refreshToken,
        login_time: new Date()
    };
    // console.log("first Before login_history:", user?.login_history);
    if (!user?.login_history) {
        user.login_history = []
    }
    console.log("Before login_history:", user.login_history);
    user?.login_history?.unshift({ ...session })
    console.log("After login_history:", user.login_history);
    // user.login_history.refresh_token = refreshToken
    await user.save({ validateBeforeSave: false })

    const userData = {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        avatar: user?.avatar || null,
        session_id: session?.session_id,
        referral_code: user?.referral_code
    }

    const data = { accesToken, refreshToken, userData }
    return res.status(200).json(
        new ApiResponse(200, data, 'Successfully Sign-in',)
    )
});


// For logOutUser Route 
const logOutUser = asyncHandler(async (req, res: Response) => {
    const { session_id } = req.body;
    console.log('req.body', req.body)
    console.log('session_id', session_id)
    const user = await User.findById(req?.user?._id)
    console.log('user', user)
    console.log('Before user.login_history', user.login_history)
    // refresh_token: undefined
    user.login_history = (user.login_history as UpdateFieldsType[]).filter(
        (session) => session?.session_id !== session_id
    );
    console.log('After user.login_history', user.login_history)
    await user.save();

    return res.status(200).json(new ApiResponse(200, {}, "User logged out"))
});


// For refreshAccessToken Route 
const refreshAccessToken = asyncHandler(async (req, res) => {
    // const token = req.headers['authorization']
    const { accesToken, refreshToken } = req.body

    if (!accesToken || !refreshToken) return res.status(400).json(new ApiError(400, 'Unathorized Request'))

    try {
        const decodedToken = await jwt.verify(accesToken, ACCESS_TOKEN_SECRET, { ignoreExpiration: true }) as jwt.JwtPayload

        const user = await User.findById(decodedToken?._id)

        // if (!user) throw new ApiError(400, "Invalid Refresh Token")

        if (!user || !user.refresh_token) return res.status(400).json(new ApiError(400, "Refresh token is expired or invalid"));

        const session = (user.login_history as UpdateFieldsType[]).find(
            (entry) => entry.session_id === decodedToken.session_id
        );

        if (!session || refreshToken !== session?.refresh_token) {
            user.login_history = (user.login_history as UpdateFieldsType[]).filter(
                (entry) => entry.session_id !== decodedToken.session_id
            );
            await user.save();
            res.status(400).json(new ApiError(400, "Refresh token is expired or invalid"))
            return
        };

        // Generate JWT token
        const newAccessToken = await user.generateAccessToken(session.session_id)
        const newRefreshToken = await user.generateRefreshToken()

        session.refresh_token = newRefreshToken;

        await user.save({ validateBeforeSave: false });

        const userData = {
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            avatar: user?.avatar || null,
            session_id: session.session_id
        }

        const data = { accessToken: newAccessToken, refreshToken: newRefreshToken, userData }

        return res.status(200).json(new ApiResponse(200, data, "Access Token Refreshed"))
    } catch (error) {
        const errorMessage = (error instanceof Error) ? error.message : 'Invalid token';
        return res.status(400).json(new ApiError(400, errorMessage || "Invalid Refresh Token"))
    }


});


// For update Password Route 
const updatePasswordUser = asyncHandler(async (req, res) => {

    const { oldPassword, newPassword } = req.body
    console.log(req.body)

    const user = await User.findById(req.user?._id)
    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)

    if (!isPasswordCorrect) return res.status(400).json(new ApiError(400, 'Invalid Password'))

    user.password = newPassword
    // await user.save({ validateBeforeSave: false })
    await user.save()

    return res.status(200).json(new ApiResponse(200, {}, "Password Changed Successfully"))
});

// For check-Email Route 
const checkEmail = asyncHandler(async (req, res) => {
    const { email } = req.body
    console.log('email --', email)

    if (!email) {
        return res.status(400).json(new ApiError(400, 'Email is required'));
    }

    const user = await User.findOne({ email })

    if (!user) return res.status(400).json(new ApiError(400, 'No account found with this email'))

    const otp = generateOTP()
    const date = Date.now() + (5 * 60 * 1000)

    sendOTPEmail(email, otp)

    user.otp = otp
    user.otp_expires = date
    await user.save();

    return res.status(200).json(new ApiResponse(200, {}, 'OTP has been sent to your email'))
});

// For check-OTP Route 
const checkOTP = asyncHandler(async (req, res) => {
    const { email, otp } = req.body
    console.log('email --', email)

    if (!email || !otp) return res.status(400).json(new ApiError(400, 'Invalid data'))

    const user = await User.findOne({ email })

    if (!user) return res.status(400).json(new ApiError(400, 'Invalid Email'))

    const now = Date.now()
    if (otp !== user.otp) {
        return res.status(400).json(new ApiError(400, 'Incorrect OTP'));
    }

    if (now > user.otp_expires) {
        return res.status(400).json(new ApiError(400, 'OTP has expired. Please request a new one.'));
    }

    const pwOtp = generateOTP()

    const PwCode = `${pwOtp}`

    user.password_verification_code = PwCode
    // user.otp_expires = date
    await user.save();

    return res.status(200).json(new ApiResponse(200, { PwCode }, 'OTP verified successfully. You may now reset your password.'))
});

// For new password through otp Route 
const updatePasswordViaOTP = asyncHandler(async (req, res) => {
    const { email, newPassword, PwCode } = req.body
    console.log('email --', email)

    if (!email || !PwCode || !newPassword) return res.status(400).json(new ApiError(400, 'Missing required fields'))

    const user = await User.findOne({ email })

    if (!user) return res.status(400).json(new ApiError(400, 'Missing required fields'))

    if (user.password_verification_code !== PwCode) return res.status(400).json(new ApiError(400, 'Invalid verification code'))

    user.password = newPassword
    user.otp = ''
    user.otp_expires = ''
    user.password_verification_code = ''
    await user.save();

    return res.status(200).json(new ApiResponse(200, {}, 'Password updated successfully'))
});

// For currentUser Route 
const currentUser = asyncHandler(async (req, res) => {
    return res.status(200).json(new ApiResponse(200, req.user, 'Current user fetched successfully'))
});


// For updateDetailsUser Route      // Pending user validation
const updateDetailsUser = asyncHandler(async (req, res) => {
    const { fullName, email, role, about, govId, address, website, currency, distance, size } = req.body

    // if (!fullName || !email || !role) {
    //     throw new ApiError(400, 'All fields are required')
    // }
    const userExist = await User.findById(req?.user?._id)
    if (!userExist) return res.status(404).json(new ApiError(404, 'User not found'));


    const updateFields: UpdateFieldsType = {};
    if (fullName) updateFields.fullName = fullName;
    if (email) updateFields.email = email;
    if (role) updateFields.role = role;
    if (address) updateFields.address = address;
    if (website) updateFields.website = website;
    if (about) updateFields.about = about;
    if (govId) {
        updateFields.verification = {};
        updateFields.verification.id_proof = govId;
    };
    if (currency) updateFields.currency = currency;
    if (distance) updateFields.distance = distance;
    if (size) updateFields.size = size;

    // If no valid fields are provided, return an error
    if (Object.keys(updateFields).length === 0) {
        return res.status(400).json(new ApiError(400, 'At least one field is required for update'));
    }

    const user = await User.findByIdAndUpdate(
        req?.user?._id,
        // '682b28c6fd00a9de0ee96b58',
        {
            $set: updateFields
        },
        {
            new: true, runValidators: true
        }
    ).select('-password')

    if (!user) return res.status(404).json(new ApiError(404, 'User not found'));

    return res.status(200).json(new ApiResponse(200, user, 'Account details updated successfully'))
    // return res.status(200).json(new ApiResponse(200, updateFields, 'Account details updated successfully'))
});


// For updateFliesUser Route         // Pending
const updateFliesUser = asyncHandler(async (req, res) => {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

    const userExist = await User.findById(req?.user?._id)
    if (!userExist) return res.status(404).json(new ApiError(404, 'User not found'));

    // File paths
    const avatarLocalPath = files?.avatar?.[0]?.path || null;
    const frontLocalPath = files?.front?.[0]?.path || null;
    const backLocalPath = files?.back?.[0]?.path || null;
    const mainLocalPath = files?.main?.[0]?.path || null;

    const avatar = await uploadOnCloud(avatarLocalPath as string)
    const frontImg = await uploadOnCloud(frontLocalPath as string)
    const backImg = await uploadOnCloud(backLocalPath as string)
    const mainImg = await uploadOnCloud(mainLocalPath as string)

    const updateFields: UpdateFieldsType = {};
    if (avatarLocalPath) updateFields.avatar = avatar as string;
    if (frontLocalPath) updateFields.frontImg = frontImg as string;
    if (backLocalPath) updateFields.backImg = backImg as string;
    if (mainLocalPath) updateFields.mainImg = mainImg as string;

    // If no files were uploaded, return an error
    if (Object.keys(updateFields).length === 0) {
        return res.status(400).json(new ApiError(400, "No files were provided for update."));
    }

    // Update user
    const user = await User.findByIdAndUpdate(
        req?.user?._id,
        { $set: updateFields },
        { new: true, runValidators: true }
    ).select('-password')

    if (!user) return res.status(404).json(new ApiError(404, "User not found."));

    return res.status(200).json(new ApiResponse(200, user, 'Files updated successfully'))
});


// For Download User data
const downloadDataJson = asyncHandler(async (req, res) => {
    const userData = await User.findById(req?.user?._id)
        // const userData = await User.findById('682b28c6fd00a9de0ee96b58')
        // .select('-__v _id -password -refresh_token -createdAt -updatedAt')
        .lean()
        .populate('fav_property created_property book_property purchase_property referral_wallet login_history')

    if (!userData) {
        return res.status(404).json(new ApiError(404, 'Unauthorized: User not found'));
    };
    if (Array.isArray(userData)) {
        return res.status(500).json(new ApiError(500, 'Unexpected data format: userData should not be an array'));
    }
    delete userData?._id;
    delete userData?.password;
    delete userData?.refresh_token;
    // delete userData?.__v;
    delete userData?.createdAt;
    delete userData?.updatedAt;

    const userEmail = Array.isArray(userData) ? (userData[0]?.email || 'me') : (userData?.email || 'me');
    const fileName = `user_data_${userEmail}.json`;
    const jsonContent = JSON.stringify(userData, null, 2); // formatted JSON

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    return res.status(200).send(jsonContent);
    // return res.status(200).json(new ApiResponse(200, jsonContent, 'Current user fetched successfully'))
});


// For delete user
const deleteUser = asyncHandler(async (req, res) => {  // pending delete images of user
    const deletedUser = await User.findByIdAndDelete(req?.user?._id)

    if (!deletedUser) {
        return res.status(404).json(new ApiError(404, 'User not found'));
    }

    return res.status(200).json(
        new ApiResponse(200, null, 'User account deleted successfully')
    );
})


// For add to favourite Route 
const addToFavProperty = asyncHandler(async (req, res) => {
    const { propertyId } = req.params
    // console.log('loading...2')
    if (!propertyId) {
        return res.status(400).json(new ApiError(400, 'Property ID is required'));
    };

    const userExist = await User.findById('682b28c6fd00a9de0ee96b58')
    // const userExist = await User.findById(req?.user?._id)
    if (!userExist) {
        return res.status(404).json(new ApiError(404, 'User not found'))
    };

    const isPropertyExist = userExist.fav_property.includes(propertyId)
    if (isPropertyExist) {
        return res.status(400).json(new ApiError(400, 'Property already in favourites'));
    };
    userExist.fav_property.unshift(propertyId);
    await userExist.save();
    return res.status(200).json(
        new ApiResponse(200, userExist.fav_property, 'Property added to favourites successfully')
    )

})



// For OTP Route 
// const otpForUser = asyncHandler( async ( req, res ) => {

// })


// For update Route 
// const updateUser = asyncHandler( async (req,res) => {

// });










// testing
const testGetUserById = asyncHandler(async (req, res) => {
    const { id } = req.params
    const data = await User.findById(id).select('-__v -password -refresh_token -createdAt -updatedAt');
    if (!data) {
        return res.status(404).json(new ApiError(404, 'User not found'));
    };
    return res.status(200).json(
        new ApiResponse(200, data, 'Successfully Sign-in',)
    )

});


export {
    registerUser, loginUser, logOutUser, updateDetailsUser, refreshAccessToken, updatePasswordUser, currentUser, updateFliesUser, downloadDataJson, deleteUser, addToFavProperty, checkEmail, checkOTP, updatePasswordViaOTP,

    testGetUserById,
}