

export interface ErrorType {
    message?: string;
    [key: string]: any;
};

export interface UserType {
    [key: string]: string | number | boolean;
};

export interface UpdateFieldsType {
    [key: string]: string | { [key: string]: string };
}

export enum Currency {
    AED = "Arab Emirate Dirhams",
    USD = "US Dollars",
    SAR = "Saudi Riyals",
    GBP = "Pound Sterling",
    EUR = "Euro",
    INR = "Indian Rupees",
    CNY = "Chinese Renminbi",
    RUB = "Russian Rouble",
    PKR = "Pakistan Rupees"
}

export interface Referral {
    user_id: string;
    referral_points?: number;
    [key: string]: any;
}

export interface UserWithReferrals {
    referrals?: Referral[];
    [key: string]: any;
}

export interface ReferralLink {
    url: string;
    link_id: string;
}

export interface ReferralTypes {
    user_id: string;
    referral_commission: number;
    date: Date
}

export interface ShareReferralLinkTypes { 
    link_id: string; 
    url: string; 
    date: Date;
    user_from_this_link: { 
        user_id: string;
        date: Date;
     } []
}

export interface PurchasedPropertyTypes {
    Property_id: string
    property_price: number
    purchase_date: Date
    [key: string]: any
}

export interface PurchaseStatsByMonthTypes  {
        [key: string]: {
            year: string
            month: string
            totalPurchaseValue: number
            totalPurchaseCount: number
            averagePurchaseValue?: number
        }
    }