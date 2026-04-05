import { users } from "../schema.js";
import { db } from "../index.js";
import { eq } from "drizzle-orm";
export async function createuser(user) {
    const [result] = await db.insert(users).values(user).onConflictDoNothing()
        .returning();
    return result;
}
export async function DeleteUsers() {
    await db.delete(users);
}
export async function GetUserByEmail(email) {
    const [result] = await db.select().from(users).
        where(eq(users.email, email));
    return result;
}
export async function updateInfo(user) {
    if (!user.id) {
        throw new Error("User ID is required for update");
    }
    const updateData = {};
    if (user.hashed_password !== undefined) {
        updateData.hashed_password = user.hashed_password;
    }
    if (user.email !== undefined) {
        updateData.email = user.email;
    }
    if (Object.keys(updateData).length === 0) {
        return null;
    }
    const [result] = await db.update(users).set(updateData).where(eq(users.id, user.id)).returning();
    return result;
}
export async function updateChirpRead(id) {
    const [result] = await db.update(users).set({
        isChirpyRed: true,
    }).where(eq(users.id, id)).returning();
    return result;
}
