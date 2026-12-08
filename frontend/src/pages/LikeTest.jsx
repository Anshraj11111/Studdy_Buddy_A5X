import { useState } from 'react';
import { LikeButton } from '../components/motion';

const LikeTest = () => {
  const [likeCount, setLikeCount] = useState(42);
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = async (liked) => {
    console.log('✅ handleLike called with:', liked);
    setIsLiked(liked);
    setLikeCount(prev => liked ? prev + 1 : prev - 1);
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-8">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 shadow-2xl">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
          Like Button Test
        </h1>
        
        <div className="flex flex-col items-center gap-8">
          <LikeButton 
            isLiked={isLiked}
            likeCount={likeCount}
            onLike={handleLike}
            size="lg"
          />
          
          <div className="text-center space-y-2">
            <p className="text-gray-600 dark:text-gray-400">
              Status: {isLiked ? '❤️ Liked' : '🤍 Not Liked'}
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              Count: {likeCount}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500">
              Click the button above to test animations
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LikeTest;
