const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Not authorized, token is missing or malformed.' });
        }
        const token = authHeader.split(' ')[1];
        const secretBuffer = Buffer.from(process.env.JWT_SECRET_KEY, 'base64');

        const decodedPayload = jwt.verify(token, secretBuffer);
        req.user = decodedPayload;
        next();

    } catch (error) {
        // This block will catch errors from jwt.verify
        console.error("JWT Verification Error:", error.message);
        return res.status(403).json({ message: 'Token is not valid.' });
    }
};

module.exports = {
    authenticateToken,
};