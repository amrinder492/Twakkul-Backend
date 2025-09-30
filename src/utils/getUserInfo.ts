import axios from "axios";
import { Request } from "express";
import useragent from "useragent";

const getUserInfo = async (req: Request) => {
    try {
        const agent = useragent.parse(req.headers['user-agent']);
        const browser = agent.toAgent();
        const os = agent.os.toString();

        // Date
        const loginTime = new Date().toLocaleString()

        // Get IP
        const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
        console.log('ip', ip)

        // Get location from IP
        let location = {};
        try {
            const geoRes = await axios.get(`https://ipinfo.io/${ip}/json?token=d11bc829a3fc9d`);
            location = geoRes.data; // city, region, country, loc, etc
            console.log('location', location)
        } catch (err) {
            console.log('Geo lookup failed', (err as any)?.message || err);
        }
        const sendData = { browser, os, ip, location, loginTime };
        return sendData;
    } catch (error) {
        console.log('error', error)
        return null;
    }
};

export default getUserInfo;