import Button from "@/components/shared/buttons/Button";

interface StickyBookingButtonProps {
  href: string;
  label: string;
}

/** Booking button pinned to the bottom of the screen on mobile only. */
export default function StickyBookingButton({
  href,
  label,
}: StickyBookingButtonProps) {
  return (
    <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 bg-gradient-to-t from-white via-white/95 to-white/0">
      <Button href={href} linkType="external" variant="black">
        {label}
      </Button>
    </div>
  );
}
