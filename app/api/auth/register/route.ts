import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { hash } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().min(10).max(16).optional(),
  city: z.string().optional(),
  state: z.string().optional()
});

export async function POST(request: Request) {
  const payload = registerSchema.parse(await request.json());
  const passwordHash = await hash(payload.password, 10);

  const user = await prisma.user.create({
    data: {
      name: payload.name,
      email: payload.email,
      passwordHash,
      role: Role.CLIENT,
      clientProfile: {
        create: {
          phone: payload.phone,
          city: payload.city,
          state: payload.state
        }
      }
    }
  });

  return NextResponse.json({ userId: user.id });
}
