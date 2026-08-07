import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";


export async function POST(
  request: Request
) {

  try {

    const body = await request.json();

    console.log("REQUEST BODY:", body);


    const supabase = await createClient();


    const result = await supabase
      .from("chatbots")
      .insert({
        name: body.name,
        description: body.description,
        model: body.model,
        system_prompt: body.system_prompt
      })
      .select();


    console.log("SUPABASE RESULT:", result);



    if(result.error){

      return NextResponse.json(
        {
          error: result.error.message,
          details: result.error
        },
        {
          status:500
        }
      );

    }


    return NextResponse.json(
      result.data,
      {
        status:200
      }
    );


  } catch(error:any){


    console.log("SERVER ERROR:", error);


    return NextResponse.json(
      {
        error:error.message
      },
      {
        status:500
      }
    );

  }

}