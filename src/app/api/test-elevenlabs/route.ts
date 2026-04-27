import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getElevenLabsClient } from "@/lib/elevenlabs";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = getElevenLabsClient();
    // Test by fetching models - lightweight API call
    const models = await client.models.list();
    return NextResponse.json({
      valid: true,
      message: `API key is valid. ${models.length || 0} models available.`,
    });
  } catch {
    return NextResponse.json({
      valid: false,
      message: "API key is invalid or expired.",
    });
  }
}
