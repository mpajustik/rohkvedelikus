import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import TeacherSessionClient from "./teacher-session-client";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function TeacherSessionPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: session, error: sessionError } = await supabase
    .from("sessions")
    .select("id, session_name, join_code, teacher_id, created_at")
    .eq("id", id)
    .single();

  if (sessionError || !session || session.teacher_id !== user.id) {
    notFound();
  }

  const { data: results, error: resultsError } = await supabase
    .from("student_results")
    .select(
      "id, student_name, score, max_score, accuracy, solved_tasks, total_tasks, time_left_seconds, duration_seconds, answers_json, notes_json, task_overview_json, submitted_at"
    )
    .eq("session_id", id)
    .order("submitted_at", { ascending: false });

  if (resultsError) {
    console.error("Session results fetch error:", resultsError);
  }

  const resultIds = (results ?? []).map((r) => r.id);

  let feedbackByResultId: Record<
    string,
    { good: string | null; challenge: string | null; next_step: string | null }
  > = {};

  if (resultIds.length > 0) {
    const { data: feedbackRows, error: feedbackError } = await supabase
      .from("teacher_feedback")
      .select("result_id, good, challenge, next_step")
      .in("result_id", resultIds);

    if (feedbackError) {
      console.error("Teacher feedback fetch error:", feedbackError);
    } else {
      feedbackByResultId = Object.fromEntries(
        (feedbackRows ?? []).map((row) => [
          row.result_id,
          {
            good: row.good,
            challenge: row.challenge,
            next_step: row.next_step,
          },
        ])
      );
    }
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const studentUrl = `${appUrl}/student/${session.join_code}`;

  return (
    <TeacherSessionClient
      sessionId={session.id}
      sessionName={session.session_name}
      joinCode={session.join_code}
      createdAt={session.created_at}
      studentUrl={studentUrl}
      results={results ?? []}
      feedbackByResultId={feedbackByResultId}
    />
  );
}