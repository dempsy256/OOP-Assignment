import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "What areas in Uganda do you cover?",
    a: "We primarily serve Kampala, Wakiso, Mukono, Entebbe, and Jinja. For large commercial projects we can travel nationwide.",
  },
  {
    q: "How quickly can a technician arrive?",
    a: "For emergencies within Greater Kampala, we typically dispatch a technician within 1–2 hours. Standard bookings are scheduled within 24 hours.",
  },
  {
    q: "Do you provide warranties on your work?",
    a: "Yes. All installations come with a minimum 12-month workmanship warranty and we honour manufacturer warranties on all equipment we supply.",
  },
  {
    q: "How much does a solar installation cost?",
    a: "Costs vary by system size. A basic home system starts around UGX 3,000,000. We provide free site assessments and transparent quotes before any work begins.",
  },
  {
    q: "Can I pay via mobile money?",
    a: "Absolutely. We accept MTN MoMo, Airtel Money, bank transfers, and cash on completion.",
  },
];

const FAQSection = () => (
  <section id="faq" className="section-padding bg-surface">
    <div className="container mx-auto max-w-3xl">
      <div className="text-center mb-14">
        <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-2">
          FAQ
        </p>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
          Common Questions
        </h2>
      </div>

      <Accordion type="single" collapsible className="space-y-3">
        {faqs.map((f, i) => (
          <AccordionItem
            key={i}
            value={`faq-${i}`}
            className="glass-card rounded-xl px-6 border border-border"
          >
            <AccordionTrigger className="text-foreground text-left font-medium hover:text-primary">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground text-sm leading-relaxed">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </section>
);

export default FAQSection;
