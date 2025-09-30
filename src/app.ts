import express, { Request, Response } from 'express'
import cors from 'cors'
import { CORS_ORIGIN } from './constants.js'
import inventoryRouter from './routes/inventoryRoute.js'
import userRouter from './routes/userRoute.js'
import propertyRouter from './routes/propertyRoute.js'
import referralRouter from './routes/referralRoute.js'
import eventRouter from './routes/eventRoute.js'
import roomRouter from './routes/roomRoute.js'

const app = express()

app.use(cors({ origin : [CORS_ORIGIN as string], credentials : true, allowedHeaders: ['Content-Type', 'Authorization'], }))
app.use(express.json({limit: "16kb"}))
app.use(express.urlencoded({extended: true, limit: '16kb'}))
app.use(express.static('public'))


app.get('/', async (req: Request,res:Response)=>{
    res.send({ message: 'hello server is running' })
    return;
});


// routes decleration
app.use('/api/v1/users',userRouter)

app.use('/api/v1/property',propertyRouter)

app.use('/api/v1/inventories',inventoryRouter)
// app.use('/api/v1/inventory',inventoryRouter)

app.use('/api/v1/referrals', referralRouter)

app.use('/api/v1/events', eventRouter)

app.use('/api/v1/rooms', roomRouter)


export default app;