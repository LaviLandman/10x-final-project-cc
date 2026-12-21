import { useEffect, useRef, useState } from 'react';
import { api } from '../api/endpoints';
import type { LikeState } from '../types';

/** How long "Your like was not saved." stays under the like button (specs/stage-2.md section 4.7). */
const FAILED_MESSAGE_MS = 4000;

/**
 * The optimistic like (scenario 6). `onChange` receives the state to show: at once after a click,
 * then the server's answer to the last click, or, if that request failed, the last state the server
 * confirmed. Answers to older clicks are not shown, so fast clicks end on the last click; but once the
 * last click has failed, a late answer to an older click is shown, because it is then the newest state
 * the server confirmed.
 */
export function useLike(postId: string, shown: LikeState, onChange: (state: LikeState) => void) {
  const [failed, setFailed] = useState(false);
  const lastClick = useRef(0);
  const confirmed = useRef<LikeState | null>(null);
  // The click whose answer `confirmed` holds: a late answer to an older click must not replace a newer one.
  const confirmedClick = useRef(0);
  // The click whose request failed while it was the last click (failures of older clicks are ignored):
  // when it equals `lastClick`, no newer click is waiting.
  const failedClick = useRef(0);
  const failTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // The latest callback: an answer that arrives after a re-render must not use an old one
  // (on the profile it also adjusts Likes Received from the state shown at that moment).
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => () => clearTimeout(failTimer.current), []);

  const toggle = async () => {
    // The state before the first click of a run is the last one the server confirmed.
    if (lastClick.current === 0 || confirmed.current === null) confirmed.current = shown;
    const click = ++lastClick.current;
    const like = !shown.isLikedByCurrentUser;
    setFailed(false);
    clearTimeout(failTimer.current);
    onChangeRef.current({ isLikedByCurrentUser: like, likesCount: Math.max(0, shown.likesCount + (like ? 1 : -1)) });

    try {
      const answer = like ? await api.like(postId) : await api.unlike(postId);
      const newest = click > confirmedClick.current;
      if (newest) {
        confirmed.current = answer;
        confirmedClick.current = click;
      }
      const lastFailed = failedClick.current === lastClick.current;
      if (click === lastClick.current || (newest && lastFailed)) onChangeRef.current(answer);
    } catch {
      if (click !== lastClick.current) return;
      failedClick.current = click;
      if (confirmed.current) onChangeRef.current(confirmed.current);
      setFailed(true);
      failTimer.current = setTimeout(() => setFailed(false), FAILED_MESSAGE_MS);
    }
  };

  return { toggle, failed };
}
