import { notFound } from "next/navigation";
import { getCurrentUser } from "@/features/auth/session";
import { renderCertificate } from "@/features/learning/certificate-pdf";
import { readCertificateCode } from "@/features/learning/rules";
import { getDb } from "@/lib/db";
import { getPaymentEnv } from "@/lib/env";

/** The file is for its owner (and the admin); everyone else can check the code on /verify. */
export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  const user = await getCurrentUser();
  const code = readCertificateCode((await params).code);
  const certificate = user && code ? await getDb().certificate.findUnique({ where: { code } }) : null;
  if (!certificate || (certificate.userId !== user!.id && user!.role !== "ADMIN")) notFound();

  const verifyUrl = new URL(`/verify/${certificate.code}`, getPaymentEnv().APP_ORIGIN).toString();
  const pdf = await renderCertificate({ ...certificate, verifyUrl });
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="certificate-${certificate.code}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
