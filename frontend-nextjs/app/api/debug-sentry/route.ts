import { NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type } = body;

    switch (type) {
      case "server-error":
        // This will be caught by Sentry's error boundary
        throw new Error("Debug Sentry Server Error - This is a test server error for debugging Sentry integration");
      
      case "captured-exception":
        // Manually capture an exception
        const error = new Error("Debug Sentry Captured Server Exception - This is a test server exception for debugging Sentry integration");
        Sentry.captureException(error);
        return NextResponse.json({ 
          message: "Exception captured and sent to Sentry!",
          errorId: Sentry.lastEventId()
        });
      
      case "captured-message":
        // Manually capture a message
        Sentry.captureMessage("Debug Sentry Server Message - This is a test server message for debugging Sentry integration", "info");
        return NextResponse.json({ 
          message: "Message captured and sent to Sentry!",
          messageId: Sentry.lastEventId()
        });
      
      default:
        return NextResponse.json({ 
          message: "Unknown error type. Use: server-error, captured-exception, or captured-message",
          availableTypes: ["server-error", "captured-exception", "captured-message"]
        }, { status: 400 });
    }
  } catch (error) {
    // This error will be automatically captured by Sentry
    console.error("Debug Sentry API Error:", error);
    
    return NextResponse.json(
      { 
        message: "Server error occurred and was captured by Sentry",
        error: error instanceof Error ? error.message : "Unknown error",
        errorId: Sentry.lastEventId()
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Sentry Debug API is working",
    availableMethods: ["POST"],
    availableTypes: ["server-error", "captured-exception", "captured-message"],
    instructions: "Send a POST request with a JSON body containing 'type' field"
  });
}
