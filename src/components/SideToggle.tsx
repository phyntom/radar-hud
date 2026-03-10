import { UnstyledButton } from '@mantine/core';
import classes from './SideToggle.module.css';
import clsx from 'clsx';

interface SideToggleProps {
  ariaLabel?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  classNames?: Record<string, string>;
  toggle: () => void;
  side?: 'left' | 'right';
}

export function SideToggle({
  ariaLabel,
  children,
  style,
  side = 'left',
  toggle
}: SideToggleProps) {
  return (
    <UnstyledButton  aria-label={ariaLabel} style={style} className={clsx(side === 'left' ? classes.toggleBtnLeft : classes.toggleBtnRight,classes.toggleBtn)} onClick={toggle}>
      {children}
    </UnstyledButton>
  );
}
