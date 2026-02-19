import { useState } from 'react';
import './Tooltip.css';

interface TooltipProps {
  content: string;
  children: React.ReactNode;
  side?: 'top' | 'bottom';
}

export function Tooltip({ content, children, side = 'top' }: TooltipProps) {
  const [visible, setVisible] = useState(false);

  return (
    <span
      className="tooltip-wrap"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span className={`tooltip-bubble tooltip-bubble--${side}`} role="tooltip">
          {content}
        </span>
      )}
    </span>
  );
}

export function InfoIcon({ title }: { title: string }) {
  return (
    <Tooltip content={title}>
      <span className="info-icon" aria-label={title}>ⓘ</span>
    </Tooltip>
  );
}
