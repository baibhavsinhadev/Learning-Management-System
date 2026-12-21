import { useState, type SetStateAction } from "react";
import { MinusIcon, PlusIcon } from "lucide-react";
import { DUMMY_FAQS } from "@/assets/assets";

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(-1);

  const toggleFAQ = (index: SetStateAction<number>) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <>
      <div className="bg-[#FAFAFA] flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-3xl">
          <div className="text-center mb-12">
            <p className="text-sm font-medium tracking-wider text-slate-900 mb-2">
              FAQ'S
            </p>

            <h1 className="text-3xl font-medium text-zinc-800">
              Everything you need to know
            </h1>
          </div>

          <div className="space-y-4">
            {DUMMY_FAQS.map((faq, index) => (
              <div key={index}>
                <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => toggleFAQ(index)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-zinc-50 transition-colors"
                  >
                    <span className="text-sm text-zinc-800 pr-4">
                      {faq.question}
                    </span>

                    <span className="shrink-0">
                      {openIndex === index ? (
                        <div className="size-7 rounded-full bg-black/4 flex items-center justify-center cursor-pointer">
                          <MinusIcon className="size-3.5 text-black/48" />
                        </div>
                      ) : (
                        <div className="size-7 rounded-full bg-black/4 flex items-center justify-center cursor-pointer">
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
                    <p className="text-sm font-light text-zinc-600 leading-relaxed">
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
