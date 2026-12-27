
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // Read the student's message
    const body = await request.json();
    const message = body.message;

    // Validate the message
    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Please enter a valid message." },
        { status: 400 }
      );
    }

    // Get Gemini API key from environment variables
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    // Connect to Gemini
    const ai = new GoogleGenAI({ apiKey });

    // Generate AI response
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: message.trim(),
    });

    // Return the response
    return NextResponse.json({
      reply: response.text || "Sorry, I could not generate a response.",
    });

  } catch (error) {
    console.error("CampusVault AI Error:", error);

    return NextResponse.json(
      { error: "Unable to generate a response. Please try again." },
      { status: 500 }
    );
  }
}