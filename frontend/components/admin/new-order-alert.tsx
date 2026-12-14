'use client';

import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {BellRing, Volume2, VolumeX} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {useAdminOrders} from '@/lib/hooks/orders/useOrders';

const SOUND_KEY = 'ami-admin-sound';

const setTabTitle = (title: string) => {
  document.title = title;
};

/** A short two-note "ding" made in the browser, so no sound file is needed. */
function ding(context: AudioContext) {
  [880, 1320].forEach((frequency, i) => {
    const start = context.currentTime + i * 0.18;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.3, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
    osc.connect(gain).connect(context.destination);
    osc.start(start);
    osc.stop(start + 0.5);
  });
}

/**
 * Shown on every admin page. When an order arrives that wasn't there before,
 * a banner appears, the tab title says so and (if turned on) a ding plays.
 */
export function NewOrderAlert() {
  const {data} = useAdminOrders('active');
  const receivedIds = data?.orders.filter(order => order.status === 'received').map(order => order.id);
  // Orders already on screen when the page opened don't count as new.
  const [seen, setSeen] = useState<Set<string> | null>(null);
  if (receivedIds && seen === null) setSeen(new Set(receivedIds));
  const fresh = seen && data ? data.orders.filter(order => order.status === 'received' && !seen.has(order.id)) : [];

  const [soundOn, setSoundOn] = useState(() => typeof window !== 'undefined' && localStorage.getItem(SOUND_KEY) === 'on');
  const audio = useRef<AudioContext | null>(null);

  // After a reload the sound setting is remembered, but the browser still needs
  // one click on the page before it may play: unlock the audio on that click.
  useEffect(() => {
    if (!soundOn) return;
    const unlock = () => {
      audio.current ??= new AudioContext();
      void audio.current.resume();
    };
    window.addEventListener('pointerdown', unlock, {once: true});
    return () => window.removeEventListener('pointerdown', unlock);
  }, [soundOn]);

  const freshKey = fresh.map(order => order.id).join(',');
  useEffect(() => {
    if (!freshKey) return;
    const title = document.title;
    setTabTitle(`(${freshKey.split(',').length}) New order · ${title}`);
    if (soundOn && audio.current) ding(audio.current);
    return () => {
      setTabTitle(title);
    };
  }, [freshKey, soundOn]);

  const toggleSound = () => {
    const next = !soundOn;
    // Browsers only allow sound after a click, so create the audio here.
    if (next) {
      audio.current ??= new AudioContext();
      void audio.current.resume();
      ding(audio.current);
    }
    localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
    setSoundOn(next);
  };

  return (
    <>
      {fresh.length > 0 && (
        <div role="alert" className="new-order-flash w-full border-b-4 border-[#1d4ed8] bg-[#1d4ed8] text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 md:px-8">
            <BellRing aria-hidden="true" className="size-6 shrink-0" />
            <p className="flex-1 text-lg font-extrabold">
              New order{fresh.length > 1 ? 's' : ''}: {fresh.map(order => `${order.orderNumber} (${order.customer.name})`).join(', ')}
            </p>
            <Link href="/admin/orders" onClick={() => setSeen(new Set(receivedIds))} className="rounded-full bg-white px-4 py-2 font-bold text-[#1d4ed8]">
              View orders
            </Link>
            <button type="button" onClick={() => setSeen(new Set(receivedIds))} className="min-h-11 px-2 font-bold underline underline-offset-4">
              Dismiss
            </button>
          </div>
        </div>
      )}
      <div className="mx-auto flex w-full max-w-7xl justify-end px-4 pt-3 md:px-8">
        <Button variant="ghost" size="sm" onClick={toggleSound} aria-pressed={soundOn}>
          {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          {soundOn ? 'Sound on for new orders' : 'Sound off for new orders'}
        </Button>
      </div>
    </>
  );
}
