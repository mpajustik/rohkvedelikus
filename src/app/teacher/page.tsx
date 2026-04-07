import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import TeacherDashboardClient from "./teacher-dashboard-client";

export default async function TeacherPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: sessions, error } = await supabase
    .from("sessions")
    .select("id, session_name, join_code, created_at")
    .eq("teacher_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Teacher sessions fetch error:", error);
  }

  return (
    <TeacherDashboardClient
      userEmail={user.email ?? ""}
      sessions={sessions ?? []}
    />
  );
}