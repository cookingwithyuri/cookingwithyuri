import type { Recipe } from "@/lib/schema";
import { TimerChip } from "./TimerChip";

export function MethodSteps({ recipe }: { recipe: Recipe }) {
  const groupOffsets: number[] = [];
  recipe.method.reduce((offset, group, i) => {
    groupOffsets[i] = offset;
    return offset + group.steps.length;
  }, 0);

  return (
    <div className="flex flex-col gap-6">
      {recipe.method.map((group, groupIndex) => (
        <div key={group.section ?? groupIndex}>
          {group.section && <h3 className="mb-3 font-display text-h3">{group.section}</h3>}
          <ol className="flex flex-col gap-5">
            {group.steps.map((step, stepIndex) => {
              const stepNumber = groupOffsets[groupIndex] + stepIndex + 1;
              const timerLabel = `${recipe.slug}-${groupIndex}-${stepIndex}`;
              return (
                <li key={stepIndex} className="flex gap-4">
                  <span className="font-display text-h2 text-terracotta shrink-0 tabular-nums">
                    {stepNumber}
                  </span>
                  <div>
                    <p className="text-body text-ink">{step.text}</p>
                    {step.timer_mins && (
                      <TimerChip label={timerLabel} durationMins={step.timer_mins} />
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}
