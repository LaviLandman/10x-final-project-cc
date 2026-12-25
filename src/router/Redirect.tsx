import { useEffect } from 'react';
import { useRouter } from './useRouter';

/** Opens another address in place of this one (Back does not return here). */
export const Redirect: React.FC<{ to: string }> = ({ to }) => {
  const { navigate } = useRouter();
  useEffect(() => navigate(to, true), [to, navigate]);
  return null;
};
