'use client';

import {timeLabel} from '@/lib/pickup';
import {cn} from '@/lib/utils';

type Choice = {value: string; label: string};

const chip =
  'relative inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border-2 border-ink px-4 font-hand text-lg transition-colors ' +
  'has-[:checked]:bg-cocoa has-[:checked]:text-cream has-[:checked]:shadow-[3px_3px_0_0_var(--ink)] ' +
  'has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-honey bg-linen text-ink hover:bg-paper-deep';

/** A row of radio buttons drawn as tap-friendly chips. */
function ChipGroup({
  legend,
  name,
  choices,
  value,
  onChange,
  className
}: {
  legend: string;
  name: string;
  choices: Choice[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-bold text-ink">{legend}</legend>
      <div className={cn('flex gap-2', className)}>
        {choices.map(choice => (
          <label key={choice.value} className={cn(chip, 'shrink-0')}>
            <input
              type="radio"
              name={name}
              value={choice.value}
              checked={value === choice.value}
              onChange={() => onChange(choice.value)}
              className="sr-only"
            />
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const PARTS = [
  {label: 'Morning', from: '00:00', until: '12:00'},
  {label: 'Afternoon', from: '12:00', until: '17:00'},
  {label: 'Evening', from: '17:00', until: '24:00'}
];

/** Pickup day chips, then the free time slots of that day grouped by part of day. */
export function PickupPicker({
  days,
  day,
  onDayChange,
  slots,
  time,
  onTimeChange,
  invalid
}: {
  days: Choice[];
  day: string;
  onDayChange: (value: string) => void;
  slots: string[];
  time: string;
  onTimeChange: (value: string) => void;
  invalid?: boolean;
}) {
  // "HH:MM" strings sort by time, so plain string compares work.
  const parts = PARTS.map(part => ({
    label: part.label,
    slots: slots.filter(slot => slot >= part.from && slot < part.until)
  })).filter(part => part.slots.length > 0);

  return (
    <div className="space-y-5">
      <ChipGroup
        legend="Day"
        name="pickup-day"
        choices={days.map(d => ({value: d.value, label: d.label.replace(/^(Today|Tomorrow), .*/, '$1')}))}
        value={day}
        onChange={onDayChange}
        className="-mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]"
      />
      <div className={cn('space-y-4 rounded-2xl', invalid && 'outline-2 outline-offset-4 outline-tomato')}>
        {parts.map(part => (
          <ChipGroup
            key={part.label}
            legend={part.label}
            name="pickup-time"
            choices={part.slots.map(slot => ({value: slot, label: timeLabel(slot)}))}
            value={time}
            onChange={onTimeChange}
            className="flex-wrap"
          />
        ))}
      </div>
    </div>
  );
}
