'use client';

import { useEffect, useState } from 'react';

const SEEN_KEY = 'makani-seen-order';
const BASE_TITLE = 'طلبات المطعم — مكاني';

/** Two rising notes, loud enough to carry across a kitchen. */
function chime() {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const context = new Ctor();
    [880, 1174].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const at = context.currentTime + index * 0.18;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.3, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.38);
      oscillator.start(at);
      oscillator.stop(at + 0.42);
    });
    window.setTimeout(() => context.close().catch(() => {}), 1500);
  } catch {
    // No audio allowed yet: the band still shows.
  }
}

function flashTitle(text: string) {
  document.title = text;
  const restore = () => {
    document.title = BASE_TITLE;
    window.removeEventListener('focus', restore);
  };
  window.addEventListener('focus', restore);
}

/**
 * The board already refreshes itself every five seconds. This is what turns that
 * refresh into something a busy kitchen notices: a chime, a system notification
 * when the tab is in the background, and a red band across the top either way.
 *
 * One tap turns it on ("شغّل التنبيهات"); after that the browser remembers the
 * permission for this site.
 */
export function NewOrderAlert({ latestOrderId }: { latestOrderId: number }) {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [alertedId, setAlertedId] = useState<number | null>(null);

  useEffect(() => {
    setPermission('Notification' in window ? Notification.permission : 'unsupported');
  }, []);

  // The first visit on this device sets the mark, so the orders already on the
  // board do not fire an alert the moment the page opens. It is written even when
  // the board is empty, so the very next order is the first thing it alerts on.
  useEffect(() => {
    try {
      if (window.localStorage.getItem(SEEN_KEY) === null) {
        window.localStorage.setItem(SEEN_KEY, String(latestOrderId));
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let seen = 0;
    try {
      seen = Number(window.localStorage.getItem(SEEN_KEY) ?? '0');
    } catch {
      seen = 0;
    }

    if (latestOrderId <= seen) return;

    try {
      window.localStorage.setItem(SEEN_KEY, String(latestOrderId));
    } catch {}

    setAlertedId(latestOrderId);
    chime();

    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification('مكاني — طلب جديد', {
          body: `وصل طلب جديد (#${latestOrderId}). افتح اللوحة تشوفه.`,
          tag: `order-${latestOrderId}`,
        });
      } catch {}
    }

    if (document.visibilityState !== 'visible') flashTitle('طلب جديد — مكاني');
  }, [latestOrderId]);

  async function askPermission() {
    if (!('Notification' in window)) return;
    const answer = await Notification.requestPermission();
    setPermission(answer);
    if (answer === 'granted') chime();
  }

  return (
    <>
      {alertedId ? (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-sm border-s-4 border-brand bg-brand/10 px-4 py-3">
          <p className="text-sm font-black text-brand-text">وصل طلب جديد (#{alertedId})</p>
          <button
            type="button"
            onClick={() => setAlertedId(null)}
            className="shrink-0 rounded-sm border border-line px-3 py-1.5 text-xs font-bold text-muted"
          >
            تمام، شفته
          </button>
        </div>
      ) : null}

      {permission === 'default' ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-sm bg-surface-3 px-4 py-3">
          <p className="text-xs font-bold text-muted">
            شغّل التنبيهات مرة واحدة، وبعدها كل طلب جديد هيطلعلك إشعار وصوت — حتى لو الشاشة على تاب تاني.
          </p>
          <button
            type="button"
            onClick={askPermission}
            className="shrink-0 rounded-sm bg-brand px-4 py-2 text-xs font-extrabold text-white"
          >
            شغّل التنبيهات
          </button>
        </div>
      ) : null}
    </>
  );
}
