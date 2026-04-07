import { NextResponse } from "next/server";
import { requireTeacher } from "@/lib/auth";
import { createClient } from "@/lib/supabase-server";
import { generateJoinCode } from "@/lib/join-code";
import type { CreateSessionBody } from "@/types/app";

export async function POST(request: Request) {
  try {
    const user = await requireTeacher();
    const supabase = await createClient();
    const body = (await request.json()) as CreateSessionBody;

    if (!body.sessionName?.trim()) {
      return NextResponse.json({ error: "sessionName is required" }, { status: 400 });
    }

    if (!body.simulationSlug?.trim()) {
      return NextResponse.json({ error: "simulationSlug is required" }, { status: 400 });
    }

    const { data: simulation, error: simulationError } = await supabase
      .from("simulations")
      .select("id, slug, title")
      .eq("slug", body.simulationSlug)
      .single();

    if (simulationError || !simulation) {
      return NextResponse.json({ error: "Simulation not found" }, { status: 404 });
    }

    let joinCode = "";
    let sessionData: unknown = null;
    let lastError: unknown = null;

    for (let i = 0; i < 5; i++) {
      joinCode = generateJoinCode(8);

      const result = await supabase
        .from("sessions")
        .insert({
          teacher_id: user.id,
          simulation_id: simulation.id,
          session_name: body.sessionName.trim(),
          join_code: joinCode,
        })
        .select("id, session_name, join_code, created_at")
        .single();

      if (!result.error) {
        sessionData = result.data;
        lastError = null;
        break;
      }

      lastError = result.error;
    }

    if (lastError) {
      return NextResponse.json(
        { error: "Failed to create session", details: lastError },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      session: sessionData,
      studentUrl: `${process.env.NEXT_PUBLIC_APP_URL}/student/${joinCode}`,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Unauthorized or invalid request", details: String(error) },
      { status: 401 }
    );
  }
}
