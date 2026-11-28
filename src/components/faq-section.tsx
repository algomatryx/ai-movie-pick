import { ChevronDown } from "lucide-react"

import { FAQ } from "@/content/site"

export function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="mx-auto mt-16 max-w-3xl scroll-mt-20">
      <h2 id="faq-heading" className="mb-2 text-center font-heading text-2xl font-semibold sm:text-3xl">
        Frequently asked questions
      </h2>
      <p className="mb-8 text-center text-sm text-muted-foreground">
        Everything you need to know about getting AI movie recommendations here.
      </p>
      <div className="divide-y rounded-2xl border bg-card">
        {FAQ.map(({ question, answer }) => (
          <details key={question} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left">
              <h3 className="text-sm font-medium sm:text-base">{question}</h3>
              <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
