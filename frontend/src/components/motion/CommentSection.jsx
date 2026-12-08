import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';

export const CommentItem = ({ comment, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ 
        duration: 0.3,
        delay: index * 0.05, // Stagger effect
        ease: 'easeOut'
      }}
      className="flex gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
    >
      <img 
        src={comment.avatar || '/default-avatar.png'} 
        alt={comment.author}
        className="w-8 h-8 rounded-full object-cover flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">
            {comment.author}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-500">
            {comment.timestamp}
          </span>
        </div>
        <p className="text-sm text-gray-700 dark:text-gray-300 mt-0.5">
          {comment.text}
        </p>
      </div>
    </motion.div>
  );
};

export const CommentInput = ({ onSubmit, placeholder = 'Write a comment...' }) => {
  const [value, setValue] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!value.trim() || isSending) return;

    setIsSending(true);
    try {
      await onSubmit(value);
      setValue('');
      setIsExpanded(false);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      layout
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className="relative"
    >
      <div className="flex gap-2 items-end">
        <motion.textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsExpanded(true)}
          placeholder={placeholder}
          rows={isExpanded ? 3 : 1}
          animate={{ height: isExpanded ? 'auto' : '40px' }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="flex-1 px-4 py-2 rounded-full resize-none
                   bg-gray-100 dark:bg-gray-800 
                   text-gray-900 dark:text-gray-100
                   placeholder-gray-500 dark:placeholder-gray-400
                   border-2 border-transparent
                   focus:border-indigo-500 focus:outline-none
                   transition-colors duration-200"
          style={{ 
            borderRadius: isExpanded ? '1rem' : '9999px',
            transition: 'border-radius 0.2s'
          }}
        />
        
        <AnimatePresence>
          {(isExpanded || value.trim()) && (
            <motion.button
              type="submit"
              disabled={!value.trim() || isSending}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              className="w-10 h-10 rounded-full flex items-center justify-center
                       bg-indigo-600 hover:bg-indigo-700 
                       text-white disabled:opacity-50 disabled:cursor-not-allowed
                       focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                       dark:focus:ring-offset-gray-900"
            >
              {isSending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.form>
  );
};

export const CommentSection = ({ comments = [], onAddComment, isExpanded = false }) => {
  return (
    <div className="space-y-3">
      <AnimatePresence mode="popLayout">
        {isExpanded && comments.map((comment, index) => (
          <CommentItem key={comment.id} comment={comment} index={index} />
        ))}
      </AnimatePresence>
      
      <CommentInput onSubmit={onAddComment} />
    </div>
  );
};
