import { MessageCircle } from "lucide-react";

const WhatsAppButton = () => (
  <a
    href="https://wa.me/256766057326?text=Hello%20VoltEdge%2C%20I%20need%20electrical%20services"
    target="_blank"
    rel="noopener noreferrer"
    className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#25D366] flex items-center justify-center shadow-lg hover:scale-110 transition-transform animate-pulse-gold"
    aria-label="Chat on WhatsApp"
  >
    <MessageCircle className="h-7 w-7 text-white" />
  </a>
);

export default WhatsAppButton;
