import { NextResponse } from "next/server";
import { requireTeacher } from "@/lib/auth";
import { createClient } from "@/lib/supabase-server";
import { toCsv } from "@/lib/csv";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  try {
    const user = await requireTeacher();
    const supabase = await createClient();
    const { id } = await context.params;

    const { data: session, error: sessionError } = await supabase
      .from("sessions")
      .select("id, session_name, teacher_id")
      .eq("id", id)
      .single();

    if (sessionError || !session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    if (session.teacher_id !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { data: results, error: resultsError } = await supabase
      .from("student_results")
      .select("id, student_name, score, max_score, accuracy, solved_tasks, total_tasks, time_left_seconds, submitted_at")
      .eq("session_id", id)
      .order("submitted_at", { ascending: false });

    if (resultsError) {
      return NextResponse.json(
        { error: "Failed to fetch results", details: resultsError },
        { status: 500 }
      );
    }

    const csv = toCsv(
      (results ?? []).map((row) => ({
        id: row.id,
        student_name: row.student_name,
        score: row.score,
        max_score: row.max_score,
        accuracy: row.accuracy,
        solved_tasks: row.solved_tasks,
        total_tasks: row.total_tasks,
        time_left_seconds: row.time_left_seconds,
        submitted_at: row.submitted_at,
      }))
    );

    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="session-${id}-results.csv"`,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Unauthorized or invalid request", details: String(error) },
      { status: 401 }
    );
  }
}
