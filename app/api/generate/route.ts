import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getClient() {
  return new OpenAI({
    baseURL: "https://api.deepseek.com/v1",
    apiKey: process.env.OPENAI_API_KEY ?? "sk-dummy",
  });
}

export async function POST(req: NextRequest) {
  try {
    const { destination, season, timeOfDay, cameraType } = await req.json();

    const prompt = `You are an AI travel photography expedition planner. Create a detailed shot list for a photography trip.

Trip Details:
- Destination: ${destination}
- Season/Time of Year: ${season}
- Preferred Time of Day: ${timeOfDay}
- Camera Type: ${cameraType}

Provide a comprehensive photography plan including:
1. Golden hour and blue hour locations at ${destination} with exact directional advice
2. Must-capture signature shots by specific location (neighborhood, viewpoint, landmark)
3. Hidden gems and off-the-beaten-path composition spots locals know
4. Recommended camera settings for ${cameraType} at golden/blue hour (ISO, aperture, shutter)
5. Recommended gear list for this specific trip (lens types, filters, tripod needs)
6. Weather contingency shots for ${season}
7. Street photography tips and ethical considerations at ${destination}
8. Post-processing recommendations for the style that matches ${timeOfDay} photography

Format with markdown, include specific GPS coordinate suggestions where helpful, and use bullet lists for gear.`;

    const client = getClient();
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 1200,
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
