"use client";

import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const prompts = [
  {
    name: "body",
    question: "How does your body feel right now?",
    answers: ["Relaxed", "Tense", "Heavy", "Restless", "Not sure"],
  },
  {
    name: "need",
    question: "What would help you feel grounded?",
    answers: ["A slow breath", "Stretching", "Quiet", "A short walk", "Something else"],
  },
];

export function CheckInQuestions() {
  return (
    <DialogContent className="max-h-[90dvh] gap-6 overflow-y-auto rounded-3xl bg-[#171717] p-5 sm:max-w-[353px]">
      <DialogHeader>
        <DialogTitle className="pr-6 text-xl font-semibold">Check in with yourself</DialogTitle>
        <DialogDescription>Take a moment to pause. Your answers aren’t saved.</DialogDescription>
      </DialogHeader>
      {prompts.map(({ name, question, answers }) => (
        <fieldset key={name}>
          <legend className="mb-3 text-[15px] font-semibold">{question}</legend>
          <div className="flex flex-wrap gap-2">
            {answers.map((answer) => (
              <label
                key={answer}
                className="cursor-pointer rounded-full border border-white/15 px-3 py-2 text-neutral-300 has-checked:border-[#c49b70] has-checked:bg-[#392b1e] has-checked:text-[#f5d3ae] has-focus-visible:outline-2"
              >
                <input className="sr-only" type="radio" name={name} value={answer} />
                {answer}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <DialogClose render={<Button className="h-11 rounded-full" />}>Done</DialogClose>
    </DialogContent>
  );
}
