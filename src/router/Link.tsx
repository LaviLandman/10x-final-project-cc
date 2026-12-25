import React from 'react';
import { useRouter } from './useRouter';

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  replace?: boolean;
  activeClassName?: string;
  children: React.ReactNode;
}

export const Link: React.FC<LinkProps> = ({
  to,
  replace = false,
  className = '',
  activeClassName = '',
  children,
  onClick,
  ...rest
}) => {
  const { path, navigate } = useRouter();

  // Active on an exact match or a sub-path ("/profile/a" is not active on "/profile/ab")
  const current = path.toLowerCase();
  const target = to.replace(/[?#].*$/, '').toLowerCase();
  const isActive = current === target || (target !== '/' && current.startsWith(`${target}/`));
  const combinedClassName = `${className} ${isActive ? activeClassName : ''}`.trim();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // If modifier keys are held, let the browser handle it (e.g. open in new tab)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }

    e.preventDefault();
    if (onClick) {
      onClick(e);
    }
    navigate(to, replace);
  };

  return (
    <a href={to} className={combinedClassName} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
};
