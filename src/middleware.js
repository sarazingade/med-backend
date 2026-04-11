import { NextResponse } from "next/server";

export function middleware(request) {
  // Get hostname to decide which origin to allow
  // For local development, allow localhost:3000
  const origin = request.headers.get("origin") || "";
  const allowedOrigins = [
    "http://localhost:3000", 
    "https://med-frontend-i2s9.vercel.app",
    "https://medtech-medivault.vercel.app"
  ];
  
  const isAllowed = allowedOrigins.includes(origin) || !origin;

  // Handle preflight requests
  if (request.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": isAllowed ? origin : allowedOrigins[0],
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
      },
    });
  }

  const response = NextResponse.next();

  if (isAllowed) {
    response.headers.set("Access-Control-Allow-Origin", origin || "*");
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
    response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  }

  return response;
}

// Specify which routes should use this middleware
export const config = {
  matcher: "/api/:path*",
};
