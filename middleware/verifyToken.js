import jwt from "jsonwebtoken";
export const verifyToken = (req, resp, next) => {
    const token = req.cookies.access_token;
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!token) {
        return resp.status(401).json({ sucess: "false", message: "Unauthorized" })
    }
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return resp.status(401).json({ sucess: "false", message: "Invalid or expired token" });
        }
        req.user = decoded;
        next();
    });

}