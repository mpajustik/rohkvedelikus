import { NextResponse } from "next/server";
import { requireTeacher } from "@/lib/auth";
import { createClient } from "@/lib/supabase-server";
import type { FeedbackBody } from "@/types/app";

type Context = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: Context) {
  try {
    const user = await requireTeacher();
    const supabase = await createClient();
    const { id } = await context.params;
    const body = (await request.json()) as FeedbackBody;

    const { data: resultRow, error: resultError } = await supabase
      .from("student_results")
      .select("id, session_id")
      .eq("id", id)
      .single();

    if (resultError || !resultRow) {
      return NextResponse.json({ error: "Result not found" }, { status: 404 });
    }

    const { data: session, error: sessionError } = await supabase
      .from("sessions")
      .select("id, teacher_id")
      .eq("id", resultRow.session_id)
      .single();

    if (sessionError || !session || session.teacher_id !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { data, error } = await supabase
      .from("teacher_feedback")
      .upsert(
        {
          result_id: id,
          teacher_id: user.id,
          good: body.good ?? null,
          challenge: body.challenge ?? null,
          next_step: body.nextStep ?? null,
        },
        { onConflict: "result_id" }
      )
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to save feedback", details: error },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, feedback: data });
  } catch (error) {
    return NextResponse.json(
      { error: "Unauthorized or invalid request", details: String(error) },
      { status: 401 }
    );
  }
}