import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';

export const ChatMessage = ({ 
  message, 
  isOwn = false,
  index = 0 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.3,
        delay: index * 0.05,
        ease: 'easeOut'
      }}
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`
          max-w-[70%] px-4 py-2 rounded-2xl
          ${isOwn 
            ? 'bg-indigo-600 text-white rounded-br-sm' 
            : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-sm'
          }
        `}
      >
        <p className="text-sm">{message.text}</p>
        <span className={`text-xs mt-1 block ${isOwn ? 'text-indigo-200' : 'text-gray-500 dark:text-gray-400'}`}>
          {message.time}
        </span>
      </div>
    </motion.div>
  );
};

export const TypingIndicator = () => {
  return (
    <div className="flex items-center gap-2 px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-sm w-fit">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -8, 0],
            opacity: [0.4, 1, 0.4]
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: i * 0.2,
            ease: 'easeInOut'
          }}
          className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full"
        />
      ))}
    </div>
  );
};

export const ChatContainer = ({ children, messagesEndRef }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    // Smooth scroll to bottom on new message
    messagesEndRef?.current?.scrollIntoView({ 
      behavior: 'smooth',
      block: 'end'
    });
  }, [children, messagesEndRef]);

  return (
    <div ref={containerRef} className="flex flex-col gap-3 p-4">
      {children}
      <div ref={messagesEndRef} />
    </div>
  );
};
