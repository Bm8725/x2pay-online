import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const org = await prisma.organization.create({
      data: {
        name: body.companyName,
        vatNumber: body.vatNumber || null,
        address: body.address || null,
      },
    });

    if (body.email) {
      const tempPassword = Math.random().toString(36).slice(-10);
      const passwordHash = await bcrypt.hash(tempPassword, 10);

      await prisma.user.create({
        data: {
          email: body.email,
          name: body.companyName,
          passwordHash,
          role: 'ORG_ADMIN',
          organizationId: org.id,
        },
      });

      console.log(`Temp password for ${body.email}: ${tempPassword}`);
    }

    return NextResponse.json({ success: true, organizationId: org.id });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ message: 'Failed to create merchant' }, { status: 500 });
  }
}