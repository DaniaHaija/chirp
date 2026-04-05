import { uuid,timestamp,pgTable,varchar,text,boolean } from "drizzle-orm/pg-core";



export const users=pgTable("users",{
    id:uuid("id").primaryKey().defaultRandom(),
    created_at:timestamp("created_at").notNull().defaultNow(),
    updated_at:timestamp("updated_at").notNull().defaultNow().$onUpdate(()=>new Date),
    email:varchar("email",{length:256}).unique().notNull(),
    hashed_password:varchar("hashed_password").notNull().default("unset"),
    isChirpyRed:boolean("is_chirpy_red").default(false),
});
export type newUser=typeof users.$inferInsert;
export const chirp=pgTable("chirp",{
    id:uuid("id").primaryKey().defaultRandom(),
    created_at:timestamp("created_at").notNull().defaultNow(),
    updated_at:timestamp("updated_at").notNull().defaultNow().$onUpdate(()=>new Date),
    body:text("body").notNull(),
    user_id:uuid("user_id").references(()=> users.id,{onDelete:"cascade"
      
    })

});
export type newChirp= typeof chirp.$inferInsert;
export const refresh_tokens=pgTable("refresh_tokens",{
    token:text("token").primaryKey(),
    created_at:timestamp("created_at").notNull().defaultNow(),

    updated_at:timestamp("updated_at").notNull().defaultNow().$onUpdate(()=>
        new Date()
    ),
    user_id:uuid("user_id").notNull().references(()=> users.id,{onDelete:"cascade"}),
    expires_at:timestamp("expires_at").notNull(),
    revoked_at:timestamp("revoked_at")
});
export type newRefresh_tokens=typeof refresh_tokens.$inferInsert;