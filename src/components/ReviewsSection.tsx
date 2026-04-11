import { useEffect, useState } from "react";
import { Star, Quote } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Review {
  id: string;
  electrician_name: string;
  service: string;
  rating: number;
  comment: string;
  reviewer_name: string;
  created_at: string;
}

const ReviewsSection = () => {
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(8)
      .then(({ data }) => {
        if (data) setReviews(data);
      });
  }, []);

  if (reviews.length === 0) return null;

  return (
    <section id="reviews" className="py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="text-primary font-semibold text-sm tracking-widest uppercase">
            Customer Reviews
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mt-2">
            What Our Clients Say
          </h2>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
            Real feedback from people who've used our electrician service
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 max-w-6xl mx-auto">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="bg-card border border-border rounded-xl p-5 space-y-3 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= r.rating ? "fill-primary text-primary" : "text-muted-foreground/20"
                    }`}
                  />
                ))}
              </div>

              {r.comment && (
                <div className="relative">
                  <Quote className="h-4 w-4 text-primary/30 absolute -top-1 -left-1" />
                  <p className="text-sm text-muted-foreground pl-4 line-clamp-3">{r.comment}</p>
                </div>
              )}

              <div className="pt-2 border-t border-border">
                <p className="text-sm font-medium text-foreground">{r.reviewer_name}</p>
                <p className="text-xs text-muted-foreground">
                  {r.service} · Served by {r.electrician_name}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
