import { NextResponse } from "next/server";
import { z } from "zod";

const requestSchema = z.object({
  visitorId: z.string(),
  question: z.string().min(1),
});

export async function POST(request: Request) {
  const body = await request.json();

  const result = requestSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      {
        error: "Invalid request",
      },
      {
        status: 400,
      }
    );
  }

  const { visitorId, question } = result.data;

  console.log("Visitor:", visitorId);
  console.log("Question:", question);

  return NextResponse.json({
    answer:
      "This is the first response from the EEC AI backend.",
    sources: [
      {
        document: "Example Lesson.pdf",
        excerpt: "Example retrieved content.",
      },
    ],
    confidence: "high",
  });
}