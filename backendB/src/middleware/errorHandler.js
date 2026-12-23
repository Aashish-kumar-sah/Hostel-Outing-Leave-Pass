export function errorHandler(err, req, res, next){
    if(err.type==="entity.parse.failed"){
        return res.status(400).json({message:"Invalid JSON in the request body"});
    }
    if (err.type === "entity.too.large") {
        return res.status(413).json({ message: "The request is too large. Attachments must be 4 MB or smaller, with up to 3 files per pass." });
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
