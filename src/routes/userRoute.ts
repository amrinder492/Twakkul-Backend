import { Router } from "express";
import verifyJWT from "../middlewares/checkJWTMiddleware.js";
import upload from "../middlewares/multerMiddleware.js";
import { addToFavProperty, checkEmail, checkOTP, currentUser, downloadDataJson, loginUser, logOutUser, refreshAccessToken, registerUser, testGetUserById, updateDetailsUser, updateFliesUser, updatePasswordUser, updatePasswordViaOTP } from "../controllers/userController.js";

const userRouter = Router()

userRouter.route('/register').post(
    upload.fields([
        // {
        //     name: 'avatar',
        //     maxCount: 1
        // },
        {
            name: 'frontFile',
            maxCount: 1
        },
        {
            name: 'backFile',
            maxCount: 1
        },
        {
            name: 'passportFile',
            maxCount: 1
        },
    ]),
    registerUser
)

userRouter.route('/login').post( loginUser);

userRouter.route('/refreh-token').post( refreshAccessToken);

userRouter.route('/fp-check-email').post( checkEmail);

userRouter.route('/fp-check-otp').post( checkOTP);

userRouter.route('/fp-check-pw').post( updatePasswordViaOTP);


// userRouter.route('/otp').post( ); // pending


// Secured Routes 
userRouter.route('/update-password-logged-in').post( verifyJWT, updatePasswordUser);

userRouter.route('/current-user').get( verifyJWT, currentUser);

userRouter.route('/logout').post( verifyJWT, logOutUser);

userRouter.route('/update-user-detail').post( verifyJWT, updateDetailsUser);

userRouter.route('/update-user-files').post( verifyJWT, updateFliesUser);

userRouter.route('/download-data-json').get( verifyJWT, downloadDataJson);

userRouter.route('/delete').get( verifyJWT, downloadDataJson);

userRouter.route('/fav-property/:propertyId').get( verifyJWT, addToFavProperty);

// userRouter.route('/get-all-referrals').get( verifyJWT, getAllReferrals);

// userRouter.route('/get-top-referrals').get( verifyJWT, getTopReferrals);

// userRouter.route('/create-refrral-link').post( verifyJWT, createReferralLink);

// userRouter.route('/get-referral-stats').get( getReferralStats);



// testing purpose
userRouter.route('/:id').get(testGetUserById);



export default userRouter