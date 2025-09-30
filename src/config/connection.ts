import mongoose from "mongoose"
import { DB_Name } from "../constants.js"
import dotenv from 'dotenv';
dotenv.config();

const connectDB = async () => {
    try {
        if (mongoose.connection.readyState === 1) {
            console.log('DB is already connected')
            return 
        }

        const connect = await mongoose.connect(`${process.env.MONGODB_URL}/${DB_Name}`)
        console.log(`\n Mongodb Connected !! DB Host : ${connect.connection.host}`)
        if(connect){
            console.log('DB is successfuly connected')        
        }

    } catch (error) {
        console.log('DB is not connected',error);
        process.exit(1)     
    }
}

export default connectDB