import { db } from "../index.js";
import {  eq } from "drizzle-orm";

import { newRefresh_tokens, refresh_tokens } from "../schema.js";

export async function createRefToken(retoken:newRefresh_tokens) {
    const [result]= await db.insert(refresh_tokens).values(retoken).returning();
    return result;
}
    
export async function GetByToken(token:string) {
    const[result]  =await db.select().from(refresh_tokens).where(eq(refresh_tokens.token,token)).limit(1);
    return result;
    
}
export  async function  updateRe(token:string) {
    const[result] =await db.update(refresh_tokens).set({
        revoked_at:new Date(),
        updated_at: new Date(),
    }).where(eq(refresh_tokens.token,token));
    return result;
    
}