import { useState, type SetStateAction } from "react";
import { MinusIcon, PlusIcon } from "lucide-react";

import FAQ_ITEMS from "../constants/faq.constants";

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(-1);

  const toggleFAQ = (index: SetStateAction<number>) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <>
      <div className="flex items-center justify-center bg-[#FAFAFA] px-4 py-12">
        <div className="w-full max-w-3xl">
          <div className="mb-12 text-center">
            <p className="mb-2 text-sm font-medium tracking-wider text-slate-900">
              FAQ'S
            </p>

            <h1 className="text-3xl font-medium text-zinc-800">
              Everything you need to know
            </h1>
          </div>

          <div className="space-y-4">
            {FAQ_ITEMS.map((faq, index) => (
              <div key={index}>
                <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
                  <button
                    onClick={() => toggleFAQ(index)}
                    className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-zinc-50"
                  >
                    <span className="pr-4 text-sm text-zinc-800">
                      {faq.question}
                    </span>

                    <span className="shrink-0">
                      {openIndex === index ? (
                        <div className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-black/4">
                          <MinusIcon className="size-3.5 text-black/48" />
                        </div>
                      ) : (
                        <div className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-black/4">
                          <PlusIcon className="size-3.5 text-black/48" />
                        </div>
                      )}
                    </span>
                  </button>
                </div>

                <div
                  className={`overflow-hidden transition-all duration-500 ease-in-out ${openIndex === index ? "max-h-40 opacity-100" : "max-h-0 opacity-0"}`}
                >
                  <div className="px-5 py-4">
                    <p className="text-sm leading-relaxed font-light text-zinc-600">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
