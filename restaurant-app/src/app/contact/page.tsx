import type { Metadata } from "next";
import { ContactForm } from "@/components/site/contact-form";
import { MapPin, Phone, Mail } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact — Ember & Saffron",
};

export default function ContactPage() {
  return (
    <div className="pt-40 pb-28">
      <div className="container-page grid gap-16 md:grid-cols-2">
        <div>
          <span className="eyebrow mb-6">Get in touch</span>
          <h1 className="font-display text-5xl text-bone mb-6">
            Questions, events &amp; press
          </h1>
          <p className="text-smoke leading-relaxed mb-10 max-w-sm">
            For same-day dining questions, calling ahead is fastest. For
            everything else — private events, press, feedback — send a
            message and we&apos;ll get back within a business day.
          </p>

          <ul className="space-y-5 text-sm">
            <li className="flex items-start gap-3">
              <MapPin size={18} className="text-saffron mt-0.5" />
              <span className="text-bone/90">
                214 Copperfield Lane, Bahadurgarh, Haryana (124507)
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Phone size={18} className="text-saffron mt-0.5" />
              <a href="tel:+911662000000" className="text-bone/90 hover:text-saffron">
                +91 166 200 0000
              </a>
            </li>
            <li className="flex items-start gap-3">
              <Mail size={18} className="text-saffron mt-0.5" />
              <a href="mailto:hello@emberandsaffron.com" className="text-bone/90 hover:text-saffron">
                hello@emberandsaffron.com
              </a>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-hairline bg-char/60 p-8 md:p-10">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
