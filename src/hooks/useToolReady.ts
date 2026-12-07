import { useEffect, useRef, useState } from 'react';

/** Report readiness only after React has committed the enabled controls. */
export function useToolReady<T extends HTMLElement>() {
  const [ready, setReady] = useState(false);
  const ref = useRef<T>(null);
  useEffect(() => { setReady(true); }, []);
  useEffect(() => {
    if (ready) ref.current?.dispatchEvent(new CustomEvent('exifcheck:tool-ready', { bubbles: true }));
  }, [ready]);
  return { ready, ref };
}
