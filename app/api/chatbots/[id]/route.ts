import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";


// GET single chatbot

export async function GET(
 request:Request,
 {
  params
 }:{
  params:{
    id:string
  }
 }
){


 const supabase = await createClient();


 const {
  data,
  error
 } = await supabase
 .from("chatbots")
 .select("*")
 .eq(
   "id",
   params.id
 )
 .single();



 if(error){

  return NextResponse.json(
   {
    error:error.message
   },
   {
    status:500
   }
  );

 }


 return NextResponse.json(data);

}





// UPDATE chatbot

export async function PUT(
 request:Request,
 {
  params
 }:{
  params:{
    id:string
  }
 }
){


 const body = await request.json();


 const supabase = await createClient();



 const {
  data,
  error
 } = await supabase
 .from("chatbots")
 .update({

   name:body.name,
   description:body.description,
   model:body.model,
   system_prompt:body.system_prompt

 })
 .eq(
   "id",
   params.id
 )
 .select()
 .single();



 if(error){

  return NextResponse.json(
   {
    error:error.message
   },
   {
    status:500
   }
  );

 }



 return NextResponse.json(data);


}





// DELETE chatbot

export async function DELETE(
 request:Request,
 {
  params
 }:{
  params:{
    id:string
  }
 }
){


 const supabase = await createClient();


 const {
  error
 } = await supabase
 .from("chatbots")
 .delete()
 .eq(
   "id",
   params.id
 );



 if(error){

  return NextResponse.json(
   {
    error:error.message
   },
   {
    status:500
   }
  );

 }



 return NextResponse.json({
  success:true
 });


}