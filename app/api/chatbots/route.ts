import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";


// GET all chatbots
export async function GET() {

  const supabase = await createClient();

  const {
    data,
    error
  } = await supabase
    .from("chatbots")
    .select("*")
    .order("created_at", {
      ascending:false
    });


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



// CREATE chatbot
export async function POST(
  request: Request
) {

  try {

    const body = await request.json();

    const supabase = await createClient();


    const {
      data,
      error
    } = await supabase
      .from("chatbots")
      .insert([
        {
          name: body.name,
          description: body.description,
          model: body.model,
          system_prompt: body.system_prompt
        }
      ])
      .select()
      .single();



    if(error){

      console.error(
        "SUPABASE INSERT ERROR:",
        error
      );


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


  } catch(error:any){


    console.error(
      "API ERROR:",
      error
    );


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