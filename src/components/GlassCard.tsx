import type { ReactNode } from 'react';
import './GlassCard.css';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  title?: string;
}

export default function GlassCard({ children, className = '', title }: GlassCardProps) {
  return (
    <div className={`glass-card ${className}`}>
      {title && <h3 className="glass-card-title">{title}</h3>}
      {children}
    </div>
  );
}
