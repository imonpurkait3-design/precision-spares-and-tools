import type { Metadata } from "next";
import { MapPin, Phone, Mail, Clock, MessageSquare } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/PublicShell";
import { ContactFormClient } from "@/components/forms/ContactFormClient";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Precision Spares and Tools for railway components, metro rail spares, electrical and mechanical engineering enquiries."
};

export const revalidate = 60;

export default async function ContactPage() {
  const settings = await prisma.websiteSetting
    .findUnique({ where: { id: "default" } })
    .catch(() => null);

  return (
    <PublicShell>
      <section className="border-b border-silver/15 bg-navy-deep pb-14 pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="tech-badge">GET IN TOUCH</span>
          <h1 className="mt-4 font-heading text-4xl font-bold text-white sm:text-5xl">
            CONTACT PRECISION SPARES AND TOOLS
          </h1>
          <p className="mt-4 max-w-3xl text-base text-silver">
            Connect with our technical and sales team for railway spares, metro rail
            components, custom manufacturing enquiries, or vendor documentation.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="industrial-panel space-y-5 p-7">
              <h2 className="font-heading text-xl font-bold text-white">
                Official Company Details
              </h2>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amberaccent" />
                <div>
                  <p className="font-mono text-xs uppercase text-silver/60">Official Address</p>
                  <p className="mt-0.5 text-sm text-white">
                    {settings?.officialAddress ||
                      "To be updated by administrator in Website Settings."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-amberaccent" />
                <div>
                  <p className="font-mono text-xs uppercase text-silver/60">Phone Number</p>
                  <p className="mt-0.5 text-sm text-white">
                    {settings?.phoneNumber || "To be configured in Website Settings."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-amberaccent" />
                <div>
                  <p className="font-mono text-xs uppercase text-silver/60">Business Email</p>
                  <p className="mt-0.5 text-sm text-white">
                    {settings?.businessEmail || "To be configured in Website Settings."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-amberaccent" />
                <div>
                  <p className="font-mono text-xs uppercase text-silver/60">WhatsApp</p>
                  <p className="mt-0.5 text-sm text-white">
                    {settings?.whatsappNumber || "To be configured in Website Settings."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amberaccent" />
                <div>
                  <p className="font-mono text-xs uppercase text-silver/60">Business Hours</p>
                  <p className="mt-0.5 text-sm text-white">
                    {settings?.businessHours || "To be configured in Website Settings."}
                  </p>
                </div>
              </div>
            </div>

            {settings?.mapEmbedUrl && (
              <div className="overflow-hidden rounded-xl border border-silver/15">
                <iframe
                  src={settings.mapEmbedUrl}
                  title="Precision Spares and Tools Location Map"
                  className="h-64 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <ContactFormClient />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
