import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getElevenLabsClient } from "@/lib/elevenlabs";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = getElevenLabsClient();
    const token = await client.tokens.singleUse.create("realtime_scribe");
    return NextResponse.json(token);
  } catch (error) {
    console.error("Failed to create scribe token:", error);
    return NextResponse.json(
      { error: "Failed to create token" },
      { status: 500 }
    );
  }
}
