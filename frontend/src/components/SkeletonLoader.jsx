import React from 'react';

export const ProductCardSkeleton = () => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 space-y-3 animate-pulse">
    <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-xl" />
    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
    <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-xl w-full" />
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <ProductCardSkeleton key={i} />
    ))}
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="space-y-3 animate-pulse p-4">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800 rounded-xl" />
    ))}
  </div>
);
