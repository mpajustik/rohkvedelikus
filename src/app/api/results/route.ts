import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { CreateResultBody } from "@/types/app";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateResultBody;

    if (!body.joinCode?.trim()) {
      return NextResponse.json({ error: "joinCode is required" }, { status: 400 });
    }

    if (!body.studentName?.trim()) {
      return NextResponse.json({ error: "studentName is required" }, { status: 400 });
    }

    const { data: session, error: sessionError } = await supabaseAdmin
      .from("sessions")
      .select("id, is_active")
      .eq("join_code", body.joinCode.trim())
      .single();

    if (sessionError || !session) {
      return NextResponse.json({ error: "Invalid join code" }, { status: 404 });
    }

    if (!session.is_active) {
      return NextResponse.json({ error: "Session is not active" }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from("student_results")
      .insert({
        session_id: session.id,
        student_name: body.studentName.trim(),
        score: body.score,
        max_score: body.maxScore,
        accuracy: body.accuracy,
        solved_tasks: body.solvedTasks,
        total_tasks: body.totalTasks,
        time_left_seconds: body.timeLeftSeconds,
        duration_seconds: body.durationSeconds ?? null,
        answers_json: body.answersJson ?? {},
        notes_json: body.notesJson ?? [],
        task_overview_json: body.taskOverviewJson ?? [],
      })
      .select("id, submitted_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to save result", details: error },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, result: data });
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid request", details: String(error) },
      { status: 400 }
    );
  }
}
