import jwt from 'jsonwebtoken'



const authMiddleware = (req, res, next) => {

    const authHeader = req.header("Authorization");

    if (!authHeader) {
        return res.status(401).json({ message: "access denoied , token missing" })
    }

    const [scheme, token] = authHeader.split(" ")
    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: "invalid authorization format" })
    }

    try {

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        req.user = decoded
        next()

    } catch (error) {
        return res.status(401).json({ message: "invalid or expired token" })

    }



}

export default authMiddleware