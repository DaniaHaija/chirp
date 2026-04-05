import { db } from "../index.js";
import { chirp, newChirp } from "../schema.js";
import { asc, eq } from "drizzle-orm";

export async function createchirp(Chirp:newChirp) {
    const[result]=await db.insert(chirp).values(Chirp).returning();
    return result;
    
}
export async function Getchirps() {
    const result= await db.select().from(chirp)
    .orderBy(asc(chirp.created_at));
    return result;
}
export async function Getchirp(id:string) {
    const[result]=await db.select().from(chirp)
    .where(eq(chirp.id,id))
    return result;
}
export async function deletechirp(id:string) {
    const[result]=await db.delete(chirp).where(eq(chirp.id,id));
    return result;
    
}
export async function GetchirpsAuth(user_id:string) {
    const result= await db.select().from(chirp)
    .where(eq(chirp.user_id,user_id))
    .orderBy(asc(chirp.created_at));
    return result;
}
