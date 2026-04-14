class ApiError extends Error{
    constructor(statusCode , message){
        super(message)
        this.statusCode = statusCode

        Error.captureStackTrace(this , this.constructor); //to create clean stack traces for custom error classes. 
    }
    

    static badRequest(message = "BAd Request"){
        return new ApiError(400,message);
    }
    static unauthorized(message = "Unauthorized"){
        return new ApiError(401,message);
    }
    static conflict(message = "Conflict"){
        return new ApiError(409,message);
    }
    static forbidden(message = "Forbidden"){
        return new ApiError(403,message);
    }
    static notfound(message = "notfound"){
        return new ApiError(404,message);
    }
}


export default ApiError