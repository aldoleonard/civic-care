"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Star } from "lucide-react";
import { submitReportFeedbackAction } from "@/actions/feedback-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const RATING_LABELS: Record<number, string> = {
  1: "Sangat Kurang",
  2: "Kurang Memuaskan",
  3: "Cukup Baik",
  4: "Memuaskan",
  5: "Sangat Memuaskan",
};

export interface ReportFeedbackCardProps {
  reportId: string;
  initialFeedback: {
    rating: number;
    comment: string | null;
  } | null;
}

export function ReportFeedbackCard({
  reportId,
  initialFeedback,
}: ReportFeedbackCardProps) {
  const router = useRouter();
  const [rating, setRating] = React.useState(initialFeedback?.rating ?? 0);
  const [hovered, setHovered] = React.useState(0);
  const [comment, setComment] = React.useState(initialFeedback?.comment ?? "");
  const [statusMessage, setStatusMessage] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const activeStar = hovered || rating;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(null);

    if (rating < 1 || rating > 5) {
      setStatusMessage({
        type: "error",
        text: "Pilih jumlah bintang penilaian terlebih dahulu.",
      });
      return;
    }

    startTransition(async () => {
      const res = await submitReportFeedbackAction({
        reportId,
        rating,
        comment,
      });
      if (!res.success) {
        setStatusMessage({
          type: "error",
          text: res.error ?? "Gagal menyimpan penilaian.",
        });
        return;
      }
      setStatusMessage({
        type: "success",
        text: res.message ?? "Penilaian kepuasan Anda telah disimpan.",
      });
      router.refresh();
    });
  };

  return (
    <div className="squircle-lg border border-[#DCE4DF] bg-white p-6">
      <div className="space-y-1">
        <h2 className="font-display text-lg font-bold text-[#18201D]">
          {initialFeedback ? "Penilaian Kepuasan Anda" : "Nilai Penanganan Petugas"}
        </h2>
        <p className="text-sm text-[#4A5550]">
          Bantu Pemerintah Kabupaten Cirebon meningkatkan kualitas respons
          layanan lapangan.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <div
            role="radiogroup"
            aria-label="Penilaian kepuasan penanganan"
            className="flex items-center gap-1.5"
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = star <= activeStar;
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={rating === star}
                  aria-label={`${star} bintang (${RATING_LABELS[star]})`}
                  disabled={isPending}
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => setRating(star)}
                  className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-[#FDF6EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
                >
                  <Star
                    className={cn(
                      "h-6 w-6 transition-colors",
                      filled
                        ? "fill-[#C48329] text-[#C48329]"
                        : "text-[#CBD5CE]"
                    )}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#14362B]">
            {activeStar > 0 ? (
              <>
                <span className="tabular-nums">{activeStar}/5</span>
                <span aria-hidden="true" className="text-[#9AA8A1]">
                  ·
                </span>
                <span>{RATING_LABELS[activeStar]}</span>
              </>
            ) : (
              <span className="font-normal text-[#6B7671]">
                Pilih 1 sampai 5 bintang
              </span>
            )}
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="feedbackComment"
            className="text-sm font-semibold text-[#18201D]"
          >
            Ulasan Singkat{" "}
            <span className="font-normal text-[#6B7671]">(Opsional)</span>
          </label>
          <Textarea
            id="feedbackComment"
            rows={3}
            disabled={isPending}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Ceritakan kecepatan respon atau hasil perbaikan petugas di lapangan..."
          />
        </div>

        {statusMessage && (
          <p
            className={cn(
              "flex items-center gap-2 text-sm font-medium",
              statusMessage.type === "success"
                ? "text-[#1B614B]"
                : "text-[#B91C1C]"
            )}
          >
            {statusMessage.type === "success" && (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{statusMessage.text}</span>
          </p>
        )}

        <Button
          type="submit"
          variant="default"
          disabled={isPending}
          className="h-11 w-full px-5 text-sm"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <span>
              {initialFeedback ? "Perbarui Penilaian" : "Kirim Penilaian"}
            </span>
          )}
        </Button>
      </form>
    </div>
  );
}
