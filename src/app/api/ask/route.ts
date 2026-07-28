import { corsHeaders } from "@/lib/cors";
import { validateApiKey } from "@/lib/auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rateLimit";

const requestSchema = z.object({
  visitorId: z.string().uuid(),
  question: z.string().min(1),
});

export async function OPTIONS(request: Request) {
  const origin =
    request.headers.get("origin") ?? undefined;

  return new Response(null, {
    status: 204,
    headers: corsHeaders(origin),
  });
}

export async function POST(request: Request) {
  const origin =
    request.headers.get("origin") ?? undefined;

  try {
    if (!validateApiKey(request)) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
          headers: corsHeaders(origin),
        }
      );
    }

    const body = await request.json();

    const result = requestSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Invalid request.",
          issues: result.error.flatten(),
        },
        {
          status: 400,
          headers: corsHeaders(origin),
        }
      );
    }

    const { visitorId, question } = result.data;

    const allowed =
      checkRateLimit(visitorId);

    if (!allowed) {
      return NextResponse.json(
        {
          error:
            "Too many questions. Please try again later.",
        },
        {
          status: 429,
          headers: corsHeaders(origin),
        }
      );
    }

    console.log("Visitor:", visitorId);
    console.log("Question:", question);

    return NextResponse.json(
      {
        answer:
          "This is the first response from the EEC AI backend!",
        sources: [
          {
            document: "Example Lesson.pdf",
            excerpt: "Example retrieved content.",
          },
        ],
        confidence: "high",
      },
      {
        headers: corsHeaders(origin),
      }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Internal server error.",
      },
      {
        status: 500,
        headers: corsHeaders(origin),
      }
    );
  }
}