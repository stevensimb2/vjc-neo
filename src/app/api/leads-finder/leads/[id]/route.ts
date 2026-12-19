import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sanitizeHttpUrl } from "@/lib/url-safety";
import { isValidEmailAddress } from "@/components/leads-finder/constants";

const updateLeadSchema = z.object({
  email: z.string().trim().max(254).nullable().optional(),
  phone: z.string().trim().max(100).nullable().optional(),
  website: z.string().trim().max(500).nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized. Silakan login sebagai admin." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  if (!id || id.length > 100) {
    return NextResponse.json({ error: "ID lead tidak valid." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Body request harus berupa JSON yang valid." },
      { status: 400 }
    );
  }

  const parsed = updateLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data pembaruan lead tidak valid." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.outreachLead.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Lead tidak ditemukan." },
        { status: 404 }
      );
    }

    const updateData: {
      email?: string | null;
      phone?: string | null;
      website?: string | null;
      emailStatus?: "PENDING" | "SENT" | "FAILED";
    } = {};

    if (parsed.data.email !== undefined) {
      const normalizedEmail = parsed.data.email?.trim() || null;
      if (normalizedEmail && !isValidEmailAddress(normalizedEmail)) {
        return NextResponse.json(
          { error: "Format alamat email tidak valid." },
          { status: 400 }
        );
      }
      updateData.email = normalizedEmail;
      if (
        normalizedEmail &&
        normalizedEmail !== existing.email &&
        existing.emailStatus === "FAILED"
      ) {
        updateData.emailStatus = "PENDING";
      }
    }

    if (parsed.data.phone !== undefined) {
      updateData.phone = parsed.data.phone?.trim() || null;
    }

    if (parsed.data.website !== undefined) {
      const rawWebsite = parsed.data.website?.trim() || null;
      if (rawWebsite) {
        const safeWebsite = sanitizeHttpUrl(rawWebsite);
        if (!safeWebsite) {
          return NextResponse.json(
            { error: "Format URL website tidak valid. Gunakan http:// atau https://." },
            { status: 400 }
          );
        }
        updateData.website = safeWebsite.slice(0, 500);
      } else {
        updateData.website = null;
      }
    }

    const updated = await prisma.outreachLead.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      lead: {
        id: updated.id,
        businessName: updated.businessName,
        category: updated.category,
        city: updated.city,
        address: updated.address,
        phone: updated.phone,
        email: updated.email,
        website: updated.website,
        source: updated.source,
        emailStatus: updated.emailStatus,
        lastEmailedAt: updated.lastEmailedAt
          ? updated.lastEmailedAt.toISOString()
          : null,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("[leads-finder/leads/[id]] PATCH error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui data lead." },
      { status: 500 }
    );
  }
}
