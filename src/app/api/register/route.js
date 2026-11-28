import { logger } from "@/lib/logger";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import rateLimit, { clientKey } from "@/utils/rateLimit";
import sameOrigin from "@/utils/sameOrigin";
import { NextResponse } from "next/server";
import { z } from "zod";

const registerSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  email: z.string().trim().toLowerCase().email("Invalid email").max(200),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

export async function POST(request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ message: "Invalid origin" }, { status: 403 });
  }
  const limit = await rateLimit(clientKey(request, "register"), 10, 60_000);
  if (!limit.success) {
    return NextResponse.json(
      { message: "Too many attempts, please try again later" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 },
    );
  }

  const { name, email, password } = parsed.data;
  const bootstrapAdmin =
    process.env.FIRST_ADMIN_EMAIL && email === process.env.FIRST_ADMIN_EMAIL.toLowerCase().trim();

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        {
          message: "An account with this email already exists. Sign in with Google instead.",
        },
        { status: 409 },
      );
    }

    const user = await prisma.user.create({
      data: {
        name: name || email.split("@")[0],
        email,
        passwordHash: await hashPassword(password),
        role: bootstrapAdmin ? "ADMIN" : "USER",
      },
      select: { id: true, email: true, name: true, role: true },
    });

    return NextResponse.json({ message: "Account created", user }, { status: 201 });
  } catch (error) {
    logger.error("Registration failed", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
