import { ReactNode } from "react";

interface CourseDetailPremiumProps {
  children: ReactNode;
}

/** Container da página de curso — ritmo vertical respirado para LMS premium. */
export function CourseDetailPremium({ children }: CourseDetailPremiumProps) {
  return (
    <div className="mx-auto max-w-[1400px] space-y-5 pb-8 pt-0 sm:space-y-6 md:space-y-8 md:pb-10 md:pt-1">{children}</div>
  );
}
