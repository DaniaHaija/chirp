
import postgres from "postgres";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";
import { config } from "./config.js";

const migrationClient = postgres(config.db.url, { max: 1 });
await migrate(drizzle(migrationClient), config.db.migrationConfig);

import { ok } from "assert";
import express from "express";
import { Request, Response,NextFunction } from "express";
import { text } from "stream/consumers";

import { error } from "console";
import { refresh_tokens, users } from "./db/schema.js";
import { createuser, DeleteUsers, GetUserByEmail, updateChirpRead, updateInfo } from "./db/queries/users.js";
import { createchirp, deletechirp, Getchirp, Getchirps, GetchirpsAuth } from "./db/queries/chirp.js";
import { checkPasswordHash, getAPIKey, getBearerToken, hashPassword, makeJWT ,makeRefreshToken,validateJWT} from "./auth.js";
import { nextTick } from "process";
import { validateHeaderName } from "http";
import { createRefToken, GetByToken, updateRe } from "./db/queries/refresh_tokens.js";
import { db } from "./db/index.js";
const app = express();
app.use(express.json());
const PORT=8080;


const middlewareLogResponses=(req:Request,res:Response,next:NextFunction)=>{
    res.on("finish",()=>{
        const statusCode= res.statusCode;
        if(statusCode>=400){
            const  method= req.method;
            const url=req.url;
            console.log(`[NON-OK] ${method} ${url} - Status: ${statusCode} `);
        }

    }

    );
    next();

}
app.use(middlewareLogResponses);


const middlewareMetricsInc=(req:Request,res:Response,next:NextFunction)=>{
    config.fileserverHits++;
    next();

}
app.use("/app",middlewareMetricsInc);

function handlerReadiness(req:Request,res:Response){
    res.set("Content-Type", "text/plain; charset=utf-8");
    res.status(200).send("OK");
}

app.get("/api/healthz", handlerReadiness);
app.use("/app",express.static("./src/app"));

function handlerMetrics(req:Request,res:Response){
    res.send(`Hits: ${config.fileserverHits}`);
}
app.get("/admin/metrics",(req:Request,res:Response)=>{
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.status(200).send(`<html>
  <body>
    <h1>Welcome, Chirpy Admin</h1>
    <p>Chirpy has been visited ${config.fileserverHits} times!</p>
  </body>
</html>`);
});
async function createChirphandler(req:Request,res:Response,next:NextFunction){
    try{
  const {body}= req.body;
const token=   getBearerToken(req);
if (!token) {
            return next(new Unauthorized("Token is missing"));
        }
        let user_id:string;
     try{
     user_id=  validateJWT(token,config.SECRET);}
    catch(err){
        return next(new Unauthorized("Invalid token"));
    }
    

    const forbiddenWords=["kerfuffle","sharbert","fornax"];

   if(!body||body.length>140){
   throw new BadRequest("Chirp is too long. Max length is 140");

   }
   else{
   const words= body.split(" ");


   
     for(let i=0;i<words.length;i++){

           const currentWordLower=words[i].toLowerCase();



           if(forbiddenWords.includes(currentWordLower)){

            words[i]="****";

           }



       

    }

    const cleanbody=words.join(" ");

   
     
   const result=  await createchirp({body:cleanbody,user_id:user_id});
   if(result){
    res.status(201).json({
        id:result.id,
        createdAt: result.created_at,
  updatedAt: result.updated_at,
  body: result.body,
  userId: result.user_id
    })
   }
   }
}catch(err){
    next(err);
}

}

app.post("/api/chirps",createChirphandler);
async function Getchirpshandler(req:Request,res:Response,next:NextFunction) {
    const authorId= req.query.authorId as string;
    const sortDirection=req.query.sort as string||"asc";

    let result;
    try{
    
    if(authorId){
         result= await GetchirpsAuth(authorId);}

         else{
            result= await Getchirps();
         }
         const formattedChirps=result.map((c)=>{
            return{
             id:c.id,
         createdAt: c.created_at,
         updatedAt: c.updated_at,
         body: c.body,
          userId: c.user_id}

         });
         formattedChirps.sort((a,b)=>{
            if(sortDirection === "desc"){
              return  b.createdAt.getTime() - a.createdAt.getTime();
            }
            return a.createdAt.getTime() - b.createdAt.getTime();
         })
        return  res.status(200).json(formattedChirps);


    
    }catch(err){
        next(err);
    }

}

   
   
    

app.get("/api/chirps",Getchirpshandler);
async function Getchirphandler(req:Request,res:Response) {
   const id= req.params.chirpId as string;
   
  const result= await Getchirp(id);
  if (!result) {
        return res.status(404).json({ error: "Chirp not found" });
    }
  res.status(200).json({
     id:result.id,
        createdAt: result.created_at,
  updatedAt: result.updated_at,
  body: result.body,
  userId: result.user_id

  })

    
}
app.get("/api/chirps/:chirpId",Getchirphandler);

 async function handlerreset(req:Request,res:Response){
    if(config.platform !== "dev"){
        throw new Forbidden("Forbidden: Reset is only allowed in dev platform");
    }
config.fileserverHits=0;
await DeleteUsers();

res.set("Content-Type", "text/plain; charset=utf-8");
res.send("OK");
}


app.post ("/admin/reset",handlerreset);


class NotFoundError extends Error{
    constructor(message:string){
        super(message);
    }

}
class BadRequest extends Error{
     constructor(message:string){
        super(message);
    }


}
class Unauthorized extends Error{
    constructor(message:string){
        super(message);

    }
}
class Forbidden extends Error{
    constructor(message:string){
        super(message);

    }
}
function errorHandler(err:Error,req:Request,res:Response,next:NextFunction){
   console.log(err.message);
   if(err instanceof NotFoundError){
    res.status(404).json({error:err.message})
   }
   else if(err instanceof BadRequest){
    res.status(400).json({error:err.message})
   }
   else if(err instanceof Unauthorized){
        res.status(401).json({error:err.message})}

        else if (err instanceof Forbidden){
            res.status(403).json({error:err.message})
        }
        else{
   
    res.status(500).json({
        "error": "Something went wrong on our end"})};
   

}



 async function createuserHandler(req:Request,res:Response)
{
    const useremail= req.body.email;
    const password= req.body.password;
  const hashpassword=  await hashPassword(password);
    const result= await createuser({email:useremail,hashed_password:hashpassword});
  res.status(201).json({
      id:result.id ,
      email:result.email,
      createdAt: result.created_at, 
            updatedAt: result.updated_at,
            isChirpyRed:result.isChirpyRed  
        })
}
app.post("/api/users",createuserHandler);

 async function loginHandler(req:Request,res:Response,next:NextFunction){
   const{email,password}=req.body;
   
    try{
    const user= await GetUserByEmail(email);
    if(!user){
        return next(new Unauthorized("incorrect email or password"));
    }
    else{
        
         const token=await makeJWT(user.id,3600,config.SECRET);
         const retoken=await makeRefreshToken();
         const expiresAt= new Date();
         expiresAt.setDate(expiresAt.getDate()+60);

       await createRefToken({
            token:retoken,
            user_id:user.id,
            expires_at:expiresAt,
            revoked_at:null
        });

  if( await checkPasswordHash(password,user.hashed_password)){
    res.status(200).json({
        id:user.id,
        createdAt: user.created_at,
       updatedAt: user.updated_at,
     email: user.email,
     isChirpyRed:user.isChirpyRed,
     token:token,
     refreshToken:retoken
    })}
    else{
       return next(new Unauthorized("incorrect email or password"));
    } }

  } catch(err){
    next(err);
  }

}

app.post("/api/login",loginHandler);
 async function refreshhandler(req:Request,res:Response,next:NextFunction){
    try{
  const token=  getBearerToken(req);
  if (!token) {
            return next(new Unauthorized("Token is missing"));
        }

  const ref= await GetByToken(token);

    if(!ref || ref.expires_at<new Date()||ref.revoked_at){
        return next(new Unauthorized("Invalid, expired, or revoked token"));
    }
 
 else{
     if( ref.token){
   const Atoken=await  makeJWT(ref.user_id,3600,config.SECRET);
    res.status(200).json({
        token:Atoken
    });
    
 } }}
 catch(err){
    next(err);
} }
app.post("/api/refresh",refreshhandler);
 async function revokeHandler(req:Request,res:Response,next:NextFunction){
    try{
         const token= getBearerToken(req);
         if (!token) {
            return next(new Unauthorized("Token is missing"));
        }
        await updateRe(token);
        res.status(204).send();
         
    }catch(err){
        next(err);
    }
 }
app.post("/api/revoke",revokeHandler);
 
/*async function handlerUpdateInfo(req:Request,res:Response,next:NextFunction){
    try{
    const token= getBearerToken(req);
    if(!token){
return res.status(401).json({ error: "Unauthorized" });    }
   let userId: string;
        try {
            userId = validateJWT(token, config.SECRET);
        } catch (err) {
return res.status(401).json({ error: "Invalid token" });        }
    const {password,email}=req.body;
    if (!password || !email) {
      return res.status(400).json({ error: "Email and password are required" });
    }
    
    const hashpassword= await hashPassword(password);
  const userUpdate= await updateInfo({id: userId, 
    hashed_password: hashpassword, 
    email: email});
  if(!userUpdate){
    return next(new Unauthorized("User not found"));
  }
  res.status(200).json({
      id: userUpdate.id,
  email: userUpdate.email,
  

  })
}catch(err){
    next(err);
}}
app.put("/api/users", handlerUpdateInfo);*/
async function handlerUpdateInfo(req: Request, res: Response, next: NextFunction) {
    try {
        // 1. استخراج التوكن يدوياً للتأكد من عدم وجود أخطاء في getBearerToken
      

        const token = getBearerToken(req);
        if (!token) {
            return res.status(401).json({ error: "Unauthorized" });
        }

        let userId: string;
        try {
            userId = validateJWT(token, config.SECRET);
        } catch (err) {
            return res.status(401).json({ error: "Invalid token" });
        }

        const { password, email } = req.body;
        if (!password || !email) {
            return res.status(400).json({ error: "Email and password are required" });
        }

        const hashpassword = await hashPassword(password);
        const userUpdate = await updateInfo({
            id: userId,
            hashed_password: hashpassword,
            email: email
        });

        if (!userUpdate) {
            return res.status(404).json({ error: "User not found" });
        }

        return res.status(200).json({
            id: userUpdate.id,
            email: userUpdate.email
        });

    } catch (err) {
        console.error("Error in handlerUpdateInfo:", err);
        return res.status(500).json({ error: "Something went wrong on our end" });
    }
}

app.put("/api/users", handlerUpdateInfo);
async function  handlerDelete(req:Request,res:Response,next:NextFunction) {
      try {
      

        const token = getBearerToken(req);
        if (!token) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        let user_id:string;
        try{
         user_id= await validateJWT(token,config.SECRET);}
         catch (err) {
            return res.status(401).json({ error: "Invalid token" });}
            
           const  chirpid= req.params.chirpid as string;
            
            const chirp= await Getchirp(chirpid);
            if(!chirp){
             return next(new NotFoundError("not found"));
            }
            if(chirp.user_id === user_id){
                await deletechirp(chirpid);
               res.status(204).json("No Content");
            }
            else{
                return next(new Forbidden("not allwo"));

            }

        
    
    
    } catch(err){
        next(err);
            
        }

    
}
app.delete('/api/chirps/:chirpid', handlerDelete);
async function handlerUpdateChirpRead(req:Request,res:Response,next:NextFunction) {
 const {event,data}=req.body;
 const apiKey=getAPIKey(req);
 if (apiKey !== config.POLKA_KEY) {
        return res.sendStatus(401); 
    }
    try{
       if (event !== "user.upgraded") {
            return res.sendStatus(204);
        }
       const user = await updateChirpRead(data.userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        return res.sendStatus(204);

    }

    catch(err){
        next(err);
    }
    
}
app.post("/api/polka/webhooks",handlerUpdateChirpRead);
app.use(errorHandler);
app.listen(PORT,()=>{
    console.log(`Server is running at http://localhost:${PORT}`);
});

