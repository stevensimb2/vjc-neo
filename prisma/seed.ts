import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEFAULT_SETTINGS: Array<{ key: string; value: string; isSecret: boolean }> = [
  { key: "BUSINESS_NAME", value: "Vens Jaya Computindo", isSecret: false },
  { key: "BUSINESS_PHONE", value: "+62 851 7303 8819", isSecret: false },
  { key: "BUSINESS_WHATSAPP", value: "6285173038819", isSecret: false },
  { key: "FREELLM_MODEL", value: "auto", isSecret: false },
];

async function main() {
  const email = (
    process.env.ADMIN_EMAIL || "admin@vensjayacomputindo.com"
  )
    .trim()
    .toLowerCase();
  const rawPassword = process.env.ADMIN_PASSWORD;
  const usingDefaultPassword = !rawPassword || rawPassword.trim().length === 0;
  const password = usingDefaultPassword ? "VjcAdmin2026!" : rawPassword.trim();

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: {
      email,
      passwordHash,
    },
  });

  for (const setting of DEFAULT_SETTINGS) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log(`[seed] Admin user ready: ${admin.email}`);
  if (usingDefaultPassword) {
    console.warn(
      "[seed] ADMIN_PASSWORD not set. Default password was used for new admin creation — change it immediately in production."
    );
  }
  console.log(
    `[seed] Ensured ${DEFAULT_SETTINGS.length} default non-secret settings.`
  );
}

main()
  .catch((error: unknown) => {
    console.error("[seed] Failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
