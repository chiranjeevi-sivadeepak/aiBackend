import jwt from 'jsonwebtoken'

const verifyToken=(req,res,next)=> {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length)
    : null;
  const cookieToken = req.headers.cookie
    ?.split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("token="))
    ?.slice("token=".length);
  const token = bearerToken || cookieToken;

  if(!token){
    return res.status(401).json({message:"No token Provided!"});
  }
  jwt.verify(token, process.env.JWT_SECRET,(error,decoded)=>{
    if(error){
        return res.status(403).json({message:"Invalid or expired token!"});
    }
    req.user = decoded;
    return next();
  })
}

export default verifyToken;