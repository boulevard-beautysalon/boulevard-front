import { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

interface ContainerProps {
  children?: ReactNode;
  className?: string;
}

export default function Container({
  children,
  className = "",
}: ContainerProps) {
  return (
    <div
      className={twMerge(
        `w-full max-w-[1800px] px-5 sm:px-8 lg:px-10 2xl:px-14 mx-auto`,
        className,
      )}
    >
      {children}
    </div>
  );
}
