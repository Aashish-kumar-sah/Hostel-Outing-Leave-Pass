export function errorHandler(err, req, res, next){
    if(err.type==="entity.parse.failed"){
        return res.status(400).json({message:"Invalid JSON in the request body"});
    }
    if (err.type === "entity.too.large") {
        return res.status(413).json({ message: "Profile picture must be 2 MB or smaller" });
    }
    if (err.code === "23505") {
        return res.status(409).json({ message: "A record with this value already exists" });
    }
    const status = err.statusCode || err.status || 500;
    console.error(err);
    res.status(status).json({
        message: err.isOperational ? err.message : "Something went wrong on the server"
    });
}
