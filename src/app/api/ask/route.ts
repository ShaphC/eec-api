import { corsHeaders } from "@/lib/cors";
import { validateApiKey } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";

import { NextResponse } from "next/server";
import { z } from "zod";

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

    const rateLimit = checkRateLimit(visitorId);

    if (!rateLimit.allowed) {
      if (rateLimit.reason === "cooldown") {
        return NextResponse.json(
          {
            error: `Please wait ${rateLimit.retryAfter} more second${
              rateLimit.retryAfter === 1 ? "" : "s"
            } before asking another question.`,
            code: "COOLDOWN",
            retryAfter: rateLimit.retryAfter,
          },
          {
            status: 429,
            headers: corsHeaders(origin),
          }
        );
      }

      return NextResponse.json(
        {
          error:
            "You've reached the maximum number of questions. Please try again later.",
          code: "RATE_LIMIT",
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