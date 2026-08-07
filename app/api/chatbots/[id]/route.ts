import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";


// UPDATE CHATBOT
export async function PUT(
  request: Request,
  {
    params,
  }: {
    params: Promise<{
      id: string;
    }>;
  }
) {


  const { id } = await params;


  try {

    const body = await request.json();


    const supabase = await createClient();


    const {
      data,
      error
    } = await supabase
      .from("chatbots")
      .update({

        name: body.name,
        description: body.description,
        model: body.model,
        system_prompt: body.system_prompt

      })
      .eq("id", id)
      .select()
      .single();



    if(error){

      console.log(
        "UPDATE ERROR:",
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




// GET SINGLE CHATBOT
export async function GET(
  request: Request,
  {
    params,
  }: {
    params: Promise<{
      id: string;
    }>;
  }
) {


  const { id } = await params;


  const supabase = await createClient();


  const {
    data,
    error
  } = await supabase
    .from("chatbots")
    .select("*")
    .eq("id",id)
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




// DELETE CHATBOT
export async function DELETE(
  request: Request,
  {
    params,
  }: {
    params: Promise<{
      id: string;
    }>;
  }
) {


  const { id } = await params;


  const supabase = await createClient();


  const {
    error
  } = await supabase
    .from("chatbots")
    .delete()
    .eq("id",id);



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