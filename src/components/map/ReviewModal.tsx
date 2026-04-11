import { useState } from "react";
import { Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Electrician } from "@/lib/electricianData";

interface Props {
  open: boolean;
  onClose: () => void;
  electrician: Electrician;
  service: string;
}

const ReviewModal = ({ open, onClose, electrician, service }: Props) => {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async () => {
    if (!rating || !name.trim()) {
      toast.error("Please provide your name and a rating");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("reviews").insert({
      electrician_name: electrician.name,
      electrician_id: electrician.id,
      service,
      rating,
      comment: comment.trim(),
      reviewer_name: name.trim(),
    });
    setSubmitting(false);
    if (error) {
      toast.error("Failed to submit review");
      return;
    }
    toast.success("Thank you for your review!");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md bg-card border border-border rounded-t-2xl sm:rounded-2xl p-6 space-y-5 animate-in slide-in-from-bottom-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg text-foreground">Rate your electrician</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm text-muted-foreground">
          How was your experience with <span className="text-foreground font-medium">{electrician.name}</span>?
        </p>

        {/* Stars */}
        <div className="flex gap-1 justify-center">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              onMouseEnter={() => setHovered(s)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => setRating(s)}
              className="p-1 transition-transform hover:scale-110"
            >
              <Star
                className={`h-8 w-8 transition-colors ${
                  s <= (hovered || rating)
                    ? "fill-primary text-primary"
                    : "text-muted-foreground/30"
                }`}
              />
            </button>
          ))}
        </div>

        <Input
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
        />

        <Textarea
          placeholder="Share your experience (optional)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          rows={3}
        />

        <div className="flex gap-3">
          <Button variant="ghost" className="flex-1" onClick={onClose}>
            Skip
          </Button>
          <Button variant="hero" className="flex-1" onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Submitting…" : "Submit Review"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
