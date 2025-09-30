class ApiError {
    statusCode: number;
    message: string
    success: boolean

    constructor( statusCode: number, message = 'Something went wrong'){
        this.statusCode = statusCode
        // this.data = data
        this.message = message
        this.success = false;
    }
}

export default ApiError




// class ApiError extends Error {
//     constructor(
//         statusCode,
//         message = 'Something went wrong',
//         // errors = [],
//         // stack = ''
//     ){
//         super(message)
//         this.message = message
//         this.statusCode = statusCode
//         this.data = null
//         this.success = false;
//         // this.errors = errors
        
//         // if (stack) {
//         //     this.stack = stack
//         // } else{
//         //     Error.captureStackTrace(this, this.constructor)
//         // }
//     }
// }

// module.exports = ApiError