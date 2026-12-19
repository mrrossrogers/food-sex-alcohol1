import type { APIRoute } from 'astro';
import { neon } from '@neondatabase/serverless';
export const prerender=false;
export const GET:APIRoute=async()=>{
 const headers={'Cache-Control':'no-store, private','X-Robots-Tag':'noindex'};
 try{
   if(process.env.VERCEL_ENV!=='production'||!process.env.DATABASE_URL)throw Error();
   const sql=neon(process.env.DATABASE_URL);
   await sql`select accepting from fsa_community.settings`;
   return Response.json({available:true,open:false,posts:[]},{headers});
 }catch{return Response.json({available:false,open:false,posts:[]},{headers,status:503})}
};
