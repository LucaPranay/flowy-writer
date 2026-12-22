// custom: at every start a small window asks for a donation. The OK button
// appears after five seconds; until then the window cannot be closed.
import { Heart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

const DONATE_URL =
  "https://github.com/LucaPranay/flowy-writer/blob/main/DONATE.md";
const WAIT_SECONDS = 5;

/** once per start, also when the layout is mounted again */
let dismissed = false;

export function StartupDonation() {
  const [open, setOpen] = useState(!dismissed);
  const [left, setLeft] = useState(WAIT_SECONDS);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    // counts from the clock, so a busy or hidden window does not stretch it
    const end = Date.now() + WAIT_SECONDS * 1000;
    const timer = setInterval(() => {
      const next = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(next);
      if (next === 0) clearInterval(timer);
    }, 200);
    return () => clearInterval(timer);
  }, [open]);

  const close = () => {
    dismissed = true;
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && left === 0 && close()}>
      <DialogContent
        ref={content}
        hideX
        className="max-w-sm text-center justify-items-center outline-hidden focus-visible:outline-hidden focus-visible:ring-0"
        // the focus stays off the buttons, so a stray Enter opens nothing
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          content.current?.focus();
        }}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <img src="./darkwrite_icon.png" alt="" className="size-16" />
        <DialogTitle>Flowy Writer is free</DialogTitle>
        <DialogDescription>
          Do reciprocate the offer, the energy - some very good karma points
          there.
        </DialogDescription>
        <div className="flex w-full items-center justify-center gap-3">
          <Button asChild>
            <a href={DONATE_URL} target="_blank" rel="noreferrer">
              <Heart size={16} />
              Donate
            </a>
          </Button>
          {left === 0 ? (
            <Button variant="outline" onClick={close}>
              OK
            </Button>
          ) : (
            <span className="text-sm tabular-nums opacity-70">
              Continue in {left} {left === 1 ? "second" : "seconds"}
            </span>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
