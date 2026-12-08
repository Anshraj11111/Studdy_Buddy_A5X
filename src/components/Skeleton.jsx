import React from 'react';

const Skeleton = ({ className = '', variant = 'rectangular', width, height, circle = false }) => {
  const baseClasses = 'animate-pulse bg-gradient-to-r';
  
  const variantClasses = {
    rectangular: 'rounded-lg',
    circular: 'rounded-full',
    text: 'rounded h-4',
  };

  const style = {
    width: width || '100%',
    height: height || (variant === 'text' ? '1rem' : '100%'),
    animation: 'shimmer 2s infinite',
    background: 'linear-gradient(90deg, var(--border) 0%, var(--surface-2) 50%, var(--border) 100%)',
    backgroundSize: '200% 100%',
  };

  return (
    <div 
      className={`${baseClasses} ${circle ? variantClasses.circular : variantClasses[variant]} ${className}`}
      style={style}
    />
  );
};

// Card skeleton for mentor/community cards
export const CardSkeleton = () => (
  <div className="rounded-xl p-6 space-y-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
    <div className="flex items-center gap-4">
      <Skeleton circle width="64px" height="64px" />
      <div className="flex-1 space-y-2">
        <Skeleton variant="text" width="60%" />
        <Skeleton variant="text" width="40%" />
      </div>
    </div>
    <div className="space-y-2">
      <Skeleton variant="text" width="100%" />
      <Skeleton variant="text" width="85%" />
    </div>
    <div className="flex gap-2 pt-2">
      <Skeleton variant="rectangular" width="80px" height="32px" />
      <Skeleton variant="rectangular" width="80px" height="32px" />
    </div>
  </div>
);

// Stat card skeleton for dashboard
export const StatCardSkeleton = () => (
  <div className="rounded-xl p-6 space-y-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
    <div className="flex items-center justify-between">
      <Skeleton variant="text" width="100px" />
      <Skeleton circle width="40px" height="40px" />
    </div>
    <Skeleton variant="text" width="80px" height="32px" />
    <Skeleton variant="text" width="60%" />
  </div>
);

// List item skeleton for resources
export const ListItemSkeleton = () => (
  <div className="rounded-lg p-4 flex items-center gap-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
    <Skeleton circle width="48px" height="48px" />
    <div className="flex-1 space-y-2">
      <Skeleton variant="text" width="70%" />
      <Skeleton variant="text" width="40%" />
    </div>
    <Skeleton variant="rectangular" width="100px" height="36px" />
  </div>
);

// Table skeleton for dashboard
export const TableSkeleton = ({ rows = 5 }) => (
  <div className="space-y-3">
    <div className="flex items-center gap-4 pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
      <Skeleton variant="text" width="30%" />
      <Skeleton variant="text" width="20%" />
      <Skeleton variant="text" width="20%" />
      <Skeleton variant="text" width="20%" />
    </div>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 py-2">
        <Skeleton circle width="32px" height="32px" />
        <Skeleton variant="text" width="25%" />
        <Skeleton variant="text" width="18%" />
        <Skeleton variant="text" width="18%" />
        <Skeleton variant="rectangular" width="80px" height="28px" />
      </div>
    ))}
  </div>
);

// Chart skeleton for dashboard
export const ChartSkeleton = ({ height = '300px' }) => (
  <div className="rounded-xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
    <div className="space-y-3 mb-4">
      <Skeleton variant="text" width="150px" />
      <Skeleton variant="text" width="100px" />
    </div>
    <Skeleton variant="rectangular" width="100%" height={height} />
  </div>
);

export default Skeleton;
