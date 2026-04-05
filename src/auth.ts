import argon2 from "argon2";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { error } from "node:console";
import { Request } from "express";
import crypto from "crypto";

type payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;
export  async function hashPassword(password: string): Promise<string>{
    try{
        
        return await argon2.hash(password);
    }
    catch(err){
        throw new Error("Failed to hash password");

    }

}
export async function checkPasswordHash(password: string, hash: string): Promise<boolean> {
    return await argon2.verify(hash,password);

}
 export function makeJWT(userID: string, expiresIn: number, secret: string): string{
const iat=Math.floor(Date.now()/1000);

const Mypayload:payload={
    iss:"chirpy",
    sub:userID,
    exp:iat+expiresIn,
    iat:iat,
};
return jwt.sign(Mypayload, secret);

}
 export function validateJWT(tokenString: string, secret: string): string{
try{
   const decoded = jwt.verify(tokenString, secret) as JwtPayload;
   if(!decoded.sub){
    throw new Error("ID user غير موجود في التوكن");
   }
   return decoded.sub;
}
catch(err){
    throw new Error("التوكن غير صالح أو منتهي الصلاحية");
}


}
export function getBearerToken(req: Request): string | null {
  const authHeader = req.get("Authorization");
  if (!authHeader) return null;
  if (!authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.replace("Bearer ", "").trim();
  return token;
}
 export  function makeRefreshToken ():string{
    return crypto.randomBytes(32).toString('hex');
}
export function getAPIKey(req: Request){
    const authHeader=req.get("Authorization");
     if (!authHeader) return null;
     if (!authHeader || !authHeader.startsWith("ApiKey ")) {
        return undefined;
    }
    const Key= authHeader.replace("ApiKey ","").trim();
    return Key;
}