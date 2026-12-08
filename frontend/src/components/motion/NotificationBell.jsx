import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';

export const NotificationBell = ({ 
  count = 0, 
  notifications = [],
  onOpen,
  onNotificationClick 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [prevCount, setPrevCount] = useState(count);
  const [shouldWiggle, setShouldWiggle] = useState(false);

  useEffect(() => {
    if (count > prevCount) {
      setShouldWiggle(true);
      setTimeout(() => setShouldWiggle(false), 600);
    }
    setPrevCount(count);
  }, [count, prevCount]);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    if (!isOpen) onOpen?.();
  };

  return (
    <div className="relative">
      <motion.button
        onClick={toggleDropdown}
        animate={shouldWiggle ? {
          rotate: [0, -15, 15, -10, 10, 0],
          transition: { duration: 0.6 }
        } : {}}
        whileTap={{ scale: 0.95 }}
        className="relative w-10 h-10 rounded-full flex items-center justify-center
                   bg-gray-100 dark:bg-gray-800
                   hover:bg-gray-200 dark:hover:bg-gray-700
                   text-gray-600 dark:text-gray-400
                   transition-colors duration-200
                   focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                   dark:focus:ring-offset-gray-900"
        aria-label={`Notifications ${count > 0 ? `(${count} unread)` : ''}`}
      >
        <Bell className="w-5 h-5" />
        
        {/* Badge */}
        <AnimatePresence>
          {count > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              className="absolute -top-1 -right-1 min-w-[18px] h-[18px] 
                       bg-red-500 text-white text-xs font-bold 
                       rounded-full flex items-center justify-center px-1"
            >
              {count > 99 ? '99+' : count}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40"
            />
            
            {/* Dropdown panel */}
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto
                       bg-white dark:bg-gray-800 rounded-lg shadow-xl
                       border border-gray-200 dark:border-gray-700 z-50"
            >
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                  Notifications
                </h3>
              </div>
              
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                <AnimatePresence>
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                      No notifications
                    </div>
                  ) : (
                    notifications.map((notification, index) => (
                      <motion.button
                        key={notification.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => {
                          onNotificationClick?.(notification);
                          setIsOpen(false);
                        }}
                        className="w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50
                                 transition-colors duration-150"
                      >
                        <div className="flex gap-3">
                          {notification.avatar && (
                            <img 
                              src={notification.avatar} 
                              alt=""
                              className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                            />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-900 dark:text-gray-100 line-clamp-2">
                              {notification.message}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              {notification.timestamp}
                            </p>
                          </div>
                          {!notification.read && (
                            <div className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0 mt-2" />
                          )}
                        </div>
                      </motion.button>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
