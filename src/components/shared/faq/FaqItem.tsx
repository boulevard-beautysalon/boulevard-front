"use client";
import { useState } from "react";
import PlusIcon from "@/components/shared/icons/PlusIcon";
import WaxBead from "@/components/shared/decor/WaxBead";

interface FaqItemProps {
  faqItem: { question: string; answer: string };
}

export default function FaqItem({ faqItem }: FaqItemProps) {
  const [isShownMore, setIsShownMore] = useState(false);
  const toggleShowMore = () => setIsShownMore(!isShownMore);

  const { question, answer } = faqItem;

  return (
    <div onClick={toggleShowMore} className={`relative group cursor-pointer`}>
      <div
        className={`relative flex items-center gap-6 justify-between px-8 py-[29px] lg:py-8
            rounded-full bg-white/10 shadow-[inset_0px_4px_12.6px_0px_rgba(255,255,255,0.25)] backdrop-blur-[10px] xl:group-hover:bg-purple-ultra-light 
            transition-colors duration-700 ease-in-out will-change-transform `}
      >
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background:
              "linear-gradient(270.67deg, #F2F2F2 -9.58%, #C7C7C7 103.45%)",
            padding: "1px",
            WebkitMask:
              "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        />
        <h3 className={`text-[16px] lg:text-[20px] font-light leading-[120%]`}>
          {question}
        </h3>
        <span
          aria-hidden
          className={`relative grid place-items-center size-8 lg:size-11 shrink-0 transition-transform duration-500 ease-out will-change-transform ${
            isShownMore ? "scale-x-110 scale-y-90 rotate-12" : ""
          }`}
        >
          <WaxBead tone={isShownMore ? "honey" : "rose"} className="absolute inset-0 size-full" />
          <PlusIcon
            className={`relative size-3.5 lg:size-5 text-black/70 transition duration-300 ease-in-out ${
              isShownMore ? "rotate-45" : "rotate-0"
            }`}
          />
        </span>
      </div>
      <div
        className={`relative overflow-hidden transition-[max-height,opacity] duration-700 will-change-transform mt-1 backdrop-blur-[38px] rounded-[40px] ${
          isShownMore
            ? "max-h-[800px] ease-in opacity-100"
            : "max-h-0 ease-out opacity-0"
        }`}
      >
        <div
          className={`relative px-5 lg:px-8 py-5.5 lg:py-6.5 text-[12px] lg:text-[16px] font-light leading-[120%] text-black
            bg-white/10 shadow-[inset_0px_4px_12.6px_0px_rgba(255,255,255,0.25)] backdrop-blur-[10px] rounded-[40px]`}
        >
          {answer}
          <div
            className="absolute inset-0 rounded-[40px] pointer-events-none px-5 lg:px-8 py-5.5 lg:py-6.5"
            style={{
              background:
                "linear-gradient(270.67deg, #F2F2F2 -9.58%, #C7C7C7 103.45%)",
              padding: "0.8px",
              WebkitMask:
                "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
            }}
          />
        </div>
      </div>
    </div>
  );
}
