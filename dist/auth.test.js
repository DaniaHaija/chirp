import { describe, it, expect, beforeAll } from "vitest";
import { hashPassword, checkPasswordHash, makeJWT, validateJWT } from "./auth";
import jwt from "jsonwebtoken";
describe("Password Hashing", () => {
    const password = "mySecretPassword123";
    let hash;
    beforeAll(async () => {
        hash = await hashPassword(password);
    });
    it("should return true for the correct password", async () => {
        const result = await checkPasswordHash(password, hash);
        expect(result).toBe(true);
    });
    it("should return false for the incorrect password", async () => {
        const result = await checkPasswordHash("wrongPassword", hash);
        expect(result).toBe(false);
    });
});
describe("JWT Authentication", () => {
    const userID = "user-123-abc";
    const secret = "super-secret-key";
    const expiresIn = 3600; // ساعة واحدة بالثواني
    it("should create and validate a valid JWT and return the userID (sub)", () => {
        const token = makeJWT(userID, expiresIn, secret);
        const resultID = validateJWT(token, secret);
        expect(resultID).toBe(userID);
    });
    it("should reject an expired token", () => {
        const expiredToken = makeJWT(userID, -10, secret);
        expect(() => validateJWT(expiredToken, secret)).toThrow("التوكن غير صالح أو منتهي الصلاحية");
    });
    it("should reject a token signed with the wrong secret", () => {
        const token = makeJWT(userID, expiresIn, secret);
        const wrongSecret = "another-secret-key";
        expect(() => validateJWT(token, wrongSecret)).toThrow("التوكن غير صالح أو منتهي الصلاحية");
    });
    it("should throw error if sub (userID) is missing", () => {
        const tokenWithoutSub = jwt.sign({ iss: "chirpy" }, secret);
        expect(() => validateJWT(tokenWithoutSub, secret)).toThrow("التوكن غير صالح أو منتهي الصلاحية");
    });
});
