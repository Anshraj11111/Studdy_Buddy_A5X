import { useState } from 'react';
import {
  LikeButton,
  DoubleTapLike,
  XPChip,
  FollowButton,
  PollBar,
  PollOption,
  CommentSection,
  CopyButton,
  NotificationBell,
  MentorCard,
  ChatMessage,
  TypingIndicator,
  ButtonRipple
} from '../components/motion';

const MicroInteractionsDemo = () => {
  const [likeCount, setLikeCount] = useState(42);
  const [isLiked, setIsLiked] = useState(false);
  const [xp, setXp] = useState(1250);
  const [streak, setStreak] = useState(5);
  const [followStatus, setFollowStatus] = useState('follow');
  const [hasVoted, setHasVoted] = useState(false);
  const [comments, setComments] = useState([
    { id: 1, author: 'John Doe', avatar: '', text: 'This is amazing!', timestamp: '2m ago' },
    { id: 2, author: 'Jane Smith', avatar: '', text: 'Love it!', timestamp: '5m ago' }
  ]);
  const [notifications] = useState([
    { id: 1, message: 'John liked your post', timestamp: '5m ago', read: false },
    { id: 2, message: 'New comment on your doubt', timestamp: '10m ago', read: true }
  ]);
  const [messages] = useState([
    { id: 1, text: 'Hey! How are you?', time: '10:30 AM', isOwn: false },
    { id: 2, text: 'I\'m good! Thanks for asking', time: '10:31 AM', isOwn: true },
    { id: 3, text: 'Want to study together?', time: '10:32 AM', isOwn: false }
  ]);

  const handleLike = async (liked) => {
    setIsLiked(liked);
    setLikeCount(prev => liked ? prev + 1 : prev - 1);
    if (liked) {
      setXp(prev => prev + 5);
    }
  };

  const handleDoubleTap = () => {
    if (!isLiked) {
      setIsLiked(true);
      setLikeCount(prev => prev + 1);
      setXp(prev => prev + 5);
    }
  };

  const handleFollowChange = async (currentStatus) => {
    const nextStatus = {
      'follow': 'pending',
      'pending': 'follow',
      'following': 'message',
      'message': 'following'
    };
    
    setTimeout(() => {
      setFollowStatus(nextStatus[currentStatus] || 'follow');
    }, 500);
  };

  const handleVote = (option) => {
    setHasVoted(true);
    setXp(prev => prev + 10);
  };

  const handleAddComment = async (text) => {
    const newComment = {
      id: Date.now(),
      author: 'You',
      avatar: '',
      text,
      timestamp: 'Just now'
    };
    setComments(prev => [...prev, newComment]);
    setXp(prev => prev + 3);
  };

  const mockMentor = {
    name: 'Dr. Sarah Johnson',
    isOnline: true,
    subject: 'Mathematics'
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Micro-Interactions Demo
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Test all interactive components
          </p>
        </div>

        {/* XP Chip */}
        <section className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">XP & Streak Display</h2>
          <div className="flex justify-center">
            <XPChip xp={xp} streak={streak} />
          </div>
        </section>

        {/* Like Button */}
        <section className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Like Button</h2>
          <div className="flex justify-center">
            <LikeButton 
              isLiked={isLiked}
              likeCount={likeCount}
              onLike={handleLike}
              size="lg"
            />
          </div>
        </section>

        {/* Double Tap Like */}
        <section className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Double Tap/Click to Like</h2>
          <DoubleTapLike onDoubleTap={handleDoubleTap}>
            <div className="w-full h-64 bg-gradient-to-br from-purple-400 to-pink-500 rounded-lg flex items-center justify-center text-white text-lg font-semibold">
              Double tap/click this image
            </div>
          </DoubleTapLike>
        </section>

        {/* Follow Button */}
        <section className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Follow Button States</h2>
          <div className="flex justify-center">
            <FollowButton 
              status={followStatus}
              onStatusChange={handleFollowChange}
              size="lg"
            />
          </div>
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-2">
            Current: {followStatus}
          </p>
        </section>

        {/* Poll */}
        <section className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Poll</h2>
          <div className="space-y-4">
            {hasVoted ? (
              <>
                <PollBar option="Option A" percentage={45} votes={18} color="indigo" isSelected />
                <PollBar option="Option B" percentage={30} votes={12} color="blue" />
                <PollBar option="Option C" percentage={25} votes={10} color="green" />
              </>
            ) : (
              <>
                <PollOption option="Option A" onVote={() => handleVote('A')} />
                <PollOption option="Option B" onVote={() => handleVote('B')} />
                <PollOption option="Option C" onVote={() => handleVote('C')} />
              </>
            )}
          </div>
        </section>

        {/* Comments */}
        <section className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Comments</h2>
          <CommentSection 
            comments={comments}
            onAddComment={handleAddComment}
            isExpanded={true}
          />
        </section>

        {/* Copy/Share Buttons */}
        <section className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Copy & Share</h2>
          <div className="flex gap-4 justify-center">
            <CopyButton text="https://example.com" variant="copy" />
            <CopyButton text="Check this out!" variant="share" />
          </div>
        </section>

        {/* Notification Bell */}
        <section className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Notifications</h2>
          <div className="flex justify-center">
            <NotificationBell 
              count={2}
              notifications={notifications}
            />
          </div>
        </section>

        {/* Mentor Card */}
        <section className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Mentor Card (Hover on Desktop)</h2>
          <div className="flex justify-center">
            <MentorCard mentor={mockMentor}>
              <div className="w-64 h-80 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-6 text-white">
                <h3 className="text-xl font-bold">{mockMentor.name}</h3>
                <p className="text-sm opacity-90 mt-2">{mockMentor.subject}</p>
                <div className="mt-4 text-sm">
                  {mockMentor.isOnline ? '🟢 Online' : '⚫ Offline'}
                </div>
              </div>
            </MentorCard>
          </div>
        </section>

        {/* Chat Messages */}
        <section className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Chat Messages</h2>
          <div className="space-y-3">
            {messages.map((msg, idx) => (
              <ChatMessage key={msg.id} message={msg} isOwn={msg.isOwn} index={idx} />
            ))}
            <TypingIndicator />
          </div>
        </section>

        {/* Button with Ripple */}
        <section className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Button Ripple</h2>
          <div className="flex justify-center gap-4">
            <ButtonRipple className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700">
              Click Me!
            </ButtonRipple>
            <ButtonRipple className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700">
              Or Me!
            </ButtonRipple>
          </div>
        </section>
      </div>
    </div>
  );
};

export default MicroInteractionsDemo;
