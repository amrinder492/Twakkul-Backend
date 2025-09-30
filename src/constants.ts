import dotenv from "dotenv";
dotenv.config();

export const PORT: string = process.env.PORT as string
export const DB_Name: string = 'Twakkul-Backend' as string

export const MONGODB_URL: string = process.env.MONGODB_URL as string

export const ACCESS_TOKEN_SECRET: string = process.env.ACCESS_TOKEN_SECRET as string
export const ACCESS_TOKEN_EXPIRY: string = process.env.ACCESS_TOKEN_EXPIRY as string
export const CORS_ORIGIN: string = process.env.CORS_ORIGIN as string
export const CLOUDINARY_URL: string = process.env.CLOUDINARY_URL as string
export const REFRESH_TOKEN_SECRET: string = process.env.REFRESH_TOKEN_SECRET as string
export const REFRESH_TOKEN_EXPIRY: string = process.env.REFRESH_TOKEN_EXPIRY as string

export const referral_credit_value: number = 10

export const EMAIL_USER = process.env.EMAIL_USER as string
export const EMAIL_PASS = process.env.EMAIL_PASS as string



export const mainCountryListEnum = [
    "United Arab Emirates",
    "Saudi Arabia",
    "Oman",
    "Qatar",
    "Kuwait",
    "Bahrain",
    "India",
    "Pakistan",
    "Bangladesh",
    "Sri Lanka",
    "Nepal",
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "Germany",
    "France",
    "Italy",
    "Netherlands",
    "China",
    "Japan",
    "South Korea",
    "Russia",
    "Turkey",
    "Egypt",
    "South Africa",
    "Indonesia",
    "Philippines",
    "Malaysia",
    "Singapore"
];
