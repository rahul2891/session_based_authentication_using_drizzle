import jwt from 'jsonwebtoken';

export const authenticationMiddleware = async function (req, res, next) {
    try {
        const tokenHeader = req.headers['authorization'];
       if (!tokenHeader) {
           return next();
         }
       
         if(!tokenHeader.startsWith('Bearer ')) {
           return res.status(400).json({ message: 'Invalid token format' });
         }
       
         const token = tokenHeader.split(' ')[1];
       
         const decode = jwt.verify(token, process.env.JWT_SECRET);
            req.user = decode;
            next();
       
    } catch (error) {
        next();
    }
}

export const ensureAuthenticated = async (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ message: 'You must be authenticated to access this route' });
    }
    next();
}

export const restrictToRole = function(role) {
    return function(req, res, next) {
        if (req.user.role !== role) {
            return res.status(401).json({ message: 'You are not authorized to access this route' });
        }
        return next();
}
}