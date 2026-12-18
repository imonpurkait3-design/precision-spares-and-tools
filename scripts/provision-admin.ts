import crypto from "crypto";
import readline from "readline";
import { loadEnvConfig } from "@next/env";
import { PrismaClient } from "@prisma/client";

loadEnvConfig(process.cwd());

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

function validatePassword(password: string): string | null {
  if (password.length < 12) return "Password must be at least 12 characters long.";
  if (!/[A-Z]/.test(password)) return "Password must include at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must include at least one lowercase letter.";
  if (!/[0-9]/.test(password)) return "Password must include at least one number.";
  if (!/[^A-Za-z0-9]/.test(password)) return "Password must include at least one special character.";
  if (password.includes("ReplaceWithStrong")) {
    return "Refusing to provision with example placeholder password. Provide a unique strong password.";
  }
  return null;
}

function ask(rl: readline.Interface, prompt: string): Promise<string> {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

async function main() {
  let name = process.env.INITIAL_ADMIN_NAME?.trim() || "";
  let email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase() || "";
  let password = process.env.INITIAL_ADMIN_PASSWORD || "";

  if (!email || !password || !name) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    try {
      if (!name) name = (await ask(rl, "Administrator Full Name: ")).trim();
      if (!email) email = (await ask(rl, "Administrator Email: ")).trim().toLowerCase();
      if (!password) password = (await ask(rl, "Administrator Password (min 12 chars, mixed + symbol): ")).trim();
    } finally {
      rl.close();
    }
  }

  if (!name || !email || !email.includes("@")) {
    throw new Error("Valid administrator name and email are required.");
  }

  const pwdErr = validatePassword(password);
  if (pwdErr) throw new Error(pwdErr);

  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) {
    console.log(`Administrator account already exists for ${email}. No changes made.`);
    return;
  }

  const admin = await prisma.adminUser.create({
    data: {
      name,
      email,
      passwordHash: hashPassword(password),
      role: "SUPER_ADMIN",
      isActive: true
    }
  });

  await prisma.adminActivityLog.create({
    data: {
      adminId: admin.id,
      action: "ADMIN_PROVISIONED",
      entityType: "AdminUser",
      entityId: admin.id,
      details: { role: "SUPER_ADMIN", method: "server-cli" }
    }
  });

  console.log(`SUCCESS: Provisioned SUPER_ADMIN account for ${admin.email} (ID: ${admin.id}).`);
}

main()
  .catch((err) => {
    console.error("Provisioning failed:", err.message || err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
