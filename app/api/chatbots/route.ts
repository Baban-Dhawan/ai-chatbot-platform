import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";


export async function POST(request: Request) {

  try {

    const body = await request.json();


    console.log("BODY:", body);


    const supabase = await createClient();


    const {
      data,
      error
    } = await supabase
      .from("chatbots")
      .insert({
        name: body.name,
        description: body.description,
        model: body.model,
        system_prompt: body.system_prompt
      })
      .select()
      .single();



    if(error){

      console.log("SUPABASE ERROR:", error);


      return NextResponse.json(
        {
          message:"Database Error",
          error:error.message
        },
        {
          status:500
        }
      );

    }



    return NextResponse.json(
      data,
      {
        status:201
      }
    );


  } catch(error:any){


    console.log("SERVER ERROR:",error);


    return NextResponse.json(
      {
        message:"Server Error",
        error:error.message
      },
      {
        status:500
      }
    );

  }

}