import { EMAIL_PASS, EMAIL_USER } from "../constants.js";

import  nodemailer from 'nodemailer';

export const sendOTPEmail = async (email: string, otp: string) => {

    const transporter = nodemailer.createTransport({
        service: 'gmail', 
        auth: {
            user: EMAIL_USER,
            pass: EMAIL_PASS,
        },
    });

    const mailOptions = {
        from: `"YourApp" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Your OTP Code',
        html: `<h3>Your OTP Code is:</h3><p><b>${otp}</b></p>`,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent:', info.response);
    } catch (error) {
        console.error('Error sending email:', error);
        throw new Error('Failed to send OTP email');
    }
};
