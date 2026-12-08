import React from 'react';
import { motion } from 'framer-motion';

const SchoolChannelSkeleton = () => {
  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header Section */}
      <div className="mb-8">
        <motion.div
          className="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl w-64 mb-4"
          animate={{ opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
        <motion.div
          className="h-6 bg-gray-200 dark:bg-gray-700 rounded-lg w-96 max-w-full"
          animate={{ opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.1 }}
        />
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm"
            animate={{ opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
          >
            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-lg w-24 mb-3" />
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-xl w-16 mb-2" />
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32" />
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl px-6 flex-shrink-0"
            animate={{ opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
            style={{ width: i === 0 ? '120px' : i === 1 ? '140px' : '100px' }}
          />
        ))}
      </div>

      {/* Posts Grid */}
      <div className="space-y-4">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm"
            animate={{ opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.15 }}
          >
            {/* Author Header */}
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded-full flex-shrink-0" />
              <div className="flex-1">
                <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-lg w-32 mb-2" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24" />
              </div>
            </div>

            {/* Post Content */}
            <div className="space-y-2 mb-4">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6" />
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-4/6" />
            </div>

            {/* Post Image (some posts) */}
            {i % 2 === 0 && (
              <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl mb-4" />
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-6 pt-4 border-t border-gray-100 dark:border-gray-700">
              {[0, 1, 2].map((j) => (
                <div
                  key={j}
                  className="h-9 bg-gray-200 dark:bg-gray-700 rounded-lg w-20"
                />
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default SchoolChannelSkeleton;
