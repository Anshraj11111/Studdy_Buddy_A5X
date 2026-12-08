import React from 'react';
import { motion } from 'framer-motion';

const MentorsSkeleton = () => {
  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <motion.div
          className="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl w-56 mb-4"
          animate={{ opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
        <motion.div
          className="h-6 bg-gray-200 dark:bg-gray-700 rounded-lg w-80 max-w-full"
          animate={{ opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.1 }}
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            className="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl flex-shrink-0"
            animate={{ opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
            style={{ width: i === 0 ? '80px' : i === 1 ? '120px' : i === 2 ? '140px' : '100px' }}
          />
        ))}
      </div>

      {/* Mentors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <motion.div
            key={i}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm"
            animate={{ opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.12 }}
          >
            {/* Avatar & Badge */}
            <div className="flex justify-center mb-4 relative">
              <div className="relative">
                <div className="h-24 w-24 bg-gray-200 dark:bg-gray-700 rounded-full" />
                {/* Online badge */}
                <div className="absolute bottom-1 right-1 h-5 w-5 bg-gray-200 dark:bg-gray-700 rounded-full border-4 border-white dark:border-gray-800" />
              </div>
            </div>

            {/* Name */}
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-lg w-32 mx-auto mb-2" />

            {/* Subject Tags */}
            <div className="flex flex-wrap justify-center gap-2 mb-4">
              {[0, 1].map((j) => (
                <div
                  key={j}
                  className="h-7 bg-gray-200 dark:bg-gray-700 rounded-full"
                  style={{ width: j === 0 ? '70px' : '80px' }}
                />
              ))}
            </div>

            {/* Stats Row */}
            <div className="flex justify-around items-center py-4 mb-4 border-y border-gray-100 dark:border-gray-700">
              {[0, 1, 2].map((j) => (
                <div key={j} className="text-center">
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-12 mx-auto mb-1" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16" />
                </div>
              ))}
            </div>

            {/* Bio */}
            <div className="space-y-2 mb-4">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-4/5" />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <div className="h-11 bg-gray-200 dark:bg-gray-700 rounded-xl flex-1" />
              <div className="h-11 w-11 bg-gray-200 dark:bg-gray-700 rounded-xl flex-shrink-0" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Load More */}
      <motion.div
        className="mt-8 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl w-40 mx-auto"
        animate={{ opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
    </div>
  );
};

export default MentorsSkeleton;
