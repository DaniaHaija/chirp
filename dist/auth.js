import argon2 from "argon2";
import jwt from "jsonwebtoken";
import crypto from "crypto";
export async function hashPassword(password) {
    try {
        return await argon2.hash(password);
    }
    catch (err) {
        throw new Error("Failed to hash password");
    }
}
export async function checkPasswordHash(password, hash) {
    return await argon2.verify(hash, password);
}
export function makeJWT(userID, expiresIn, secret) {
    const iat = Math.floor(Date.now() / 1000);
    const Mypayload = {
        iss: "chirpy",
        sub: userID,
        exp: iat + expiresIn,
        iat: iat,
    };
    return jwt.sign(Mypayload, secret);
}
export function validateJWT(tokenString, secret) {
    try {
        const decoded = jwt.verify(tokenString, secret);
        if (!decoded.sub) {
            throw new Error("ID user غير موجود في التوكن");
        }
        return decoded.sub;
    }
    catch (err) {
        throw new Error("التوكن غير صالح أو منتهي الصلاحية");
    }
}
export function getBearerToken(req) {
    const authHeader = req.get("Authorization");
    if (!authHeader)
        return null;
    if (!authHeader.startsWith("Bearer "))
        return null;
    const token = authHeader.replace("Bearer ", "").trim();
    return token;
}
export function makeRefreshToken() {
    return crypto.randomBytes(32).toString('hex');
}
export function getAPIKey(req) {
    const authHeader = req.get("Authorization");
    if (!authHeader)
        return null;
    if (!authHeader || !authHeader.startsWith("ApiKey ")) {
        return undefined;
    }
    const Key = authHeader.replace("ApiKey ", "").trim();
    return Key;
}
