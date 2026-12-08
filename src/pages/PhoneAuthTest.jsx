import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Phone, CheckCircle, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import { auth } from '../services/firebase';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';

export default function PhoneAuthTest() {
  const [step, setStep] = useState(1); // 1: Phone, 2: OTP
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [timer, setTimer] = useState(30);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState(null);

  // Initialize reCAPTCHA when component mounts
  useEffect(() => {
    if (!recaptchaVerifier) {
      try {
        const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
          callback: () => {
            console.log('reCAPTCHA solved');
          },
          'expired-callback': () => {
            console.log('reCAPTCHA expired');
            setError('reCAPTCHA expired. Please try again.');
          }
        });
        setRecaptchaVerifier(verifier);
      } catch (err) {
        console.error('Error initializing reCAPTCHA:', err);
      }
    }

    // Cleanup on unmount
    return () => {
      if (recaptchaVerifier) {
        recaptchaVerifier.clear();
      }
    };
  }, []);

  // Format phone number as user types
  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Remove non-digits
    if (value.length <= 10) {
      setPhone(value);
    }
  };

  // Send OTP using Firebase
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validate phone
    if (phone.length !== 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }

    setLoading(true);
    
    try {
      const formattedPhoneNumber = `+91${phone}`;
      
      if (!recaptchaVerifier) {
        throw new Error('reCAPTCHA not initialized. Please refresh the page.');
      }

      // Send OTP via Firebase
      const confirmation = await signInWithPhoneNumber(
        auth,
        formattedPhoneNumber,
        recaptchaVerifier
      );
      
      setConfirmationResult(confirmation);
      setSuccess('OTP sent successfully to your phone!');
      setStep(2);
      startTimer();
      setLoading(false);
    } catch (err) {
      console.error('Error sending OTP:', err);
      
      let errorMessage = 'Failed to send OTP. Please try again.';
      
      // Handle specific Firebase errors
      if (err.code === 'auth/invalid-phone-number') {
        errorMessage = 'Invalid phone number format.';
      } else if (err.code === 'auth/too-many-requests') {
        errorMessage = 'Too many attempts. Please try again later.';
      } else if (err.code === 'auth/quota-exceeded') {
        errorMessage = 'SMS quota exceeded. Please try again later.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setLoading(false);
      
      // Reset reCAPTCHA on error
      if (recaptchaVerifier) {
        recaptchaVerifier.clear();
        // Reinitialize reCAPTCHA
        const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible'
        });
        setRecaptchaVerifier(verifier);
      }
    }
  };

  // Handle OTP input
  const handleOTPChange = (index, value) => {
    if (value.length > 1) value = value[0]; // Only one digit
    
    const newOTP = [...otp];
    newOTP[index] = value;
    setOtp(newOTP);

    // Auto-focus next input
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }

    // Auto-submit when all filled
    if (newOTP.every(digit => digit !== '') && index === 5) {
      handleVerifyOTP(newOTP.join(''));
    }
  };

  // Handle backspace
  const handleOTPKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  // Verify OTP using Firebase
  const handleVerifyOTP = async (otpValue) => {
    setError('');
    setLoading(true);

    try {
      if (!confirmationResult) {
        throw new Error('No confirmation result. Please request OTP again.');
      }

      // Verify OTP with Firebase
      const result = await confirmationResult.confirm(otpValue);
      const user = result.user;
      
      console.log('User signed in successfully:', user);
      setSuccess(`Phone verified successfully! ✅\nUser ID: ${user.uid}`);
      setLoading(false);
      
      // Here you can redirect to dashboard or save user info
      // For now, just show success message
    } catch (err) {
      console.error('Error verifying OTP:', err);
      
      let errorMessage = 'Invalid OTP. Please try again.';
      
      if (err.code === 'auth/invalid-verification-code') {
        errorMessage = 'Invalid OTP code. Please check and try again.';
      } else if (err.code === 'auth/code-expired') {
        errorMessage = 'OTP expired. Please request a new one.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setOtp(['', '', '', '', '', '']);
      document.getElementById('otp-0')?.focus();
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    setOtp(['', '', '', '', '', '']);
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      const formattedPhoneNumber = `+91${phone}`;
      
      // Reinitialize reCAPTCHA
      if (recaptchaVerifier) {
        recaptchaVerifier.clear();
      }
      
      const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible'
      });
      setRecaptchaVerifier(verifier);

      const confirmation = await signInWithPhoneNumber(
        auth,
        formattedPhoneNumber,
        verifier
      );
      
      setConfirmationResult(confirmation);
      setSuccess('OTP resent successfully!');
      startTimer();
      setLoading(false);
    } catch (err) {
      console.error('Error resending OTP:', err);
      setError('Failed to resend OTP. Please try again.');
      setLoading(false);
    }
  };

  // Timer for resend
  const startTimer = () => {
    setTimer(30);
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Go back
  const handleBack = () => {
    setStep(1);
    setOtp(['', '', '', '', '', '']);
    setError('');
    setSuccess('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" 
         style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      
      {/* Hidden reCAPTCHA container */}
      <div id="recaptcha-container"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone className="text-indigo-600" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Firebase Phone Auth Test</h2>
            <p className="text-gray-600 mt-2">
              {step === 1 ? 'Enter your phone number' : 'Enter verification code'}
            </p>
          </div>

          {/* Step 1: Phone Number */}
          {step === 1 && (
            <form onSubmit={handleSendOTP} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="flex items-center border-2 border-gray-300 rounded-lg px-4 py-3 focus-within:border-indigo-500 transition bg-white">
                  <span className="text-gray-500 font-medium">+91</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder="98765 43210"
                    className="flex-1 ml-2 outline-none text-lg text-gray-900 bg-white"
                    maxLength="10"
                    autoFocus
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Enter 10-digit mobile number
                </p>
              </div>

              {/* Error/Success Messages */}
              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
                >
                  <AlertCircle size={16} />
                  {error}
                </motion.div>
              )}

              {success && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm"
                >
                  <CheckCircle size={16} />
                  {success}
                </motion.div>
              )}

              {/* Send OTP Button */}
              <button
                type="submit"
                disabled={loading || phone.length !== 10}
                className="w-full py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Sending OTP...
                  </>
                ) : (
                  'Send OTP'
                )}
              </button>

              {/* Info Note */}
              <div className="text-center text-xs text-gray-500 mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                📌 <strong>Real Firebase Auth:</strong> You'll receive a real OTP SMS.
                <br />Make sure your phone number is correct!
              </div>
            </form>
          )}

          {/* Step 2: OTP Verification */}
          {step === 2 && (
            <div className="space-y-6">
              {/* Back Button */}
              <button
                onClick={handleBack}
                className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium"
              >
                <ArrowLeft size={16} />
                Change Number
              </button>

              {/* Phone Display */}
              <div className="text-center">
                <p className="text-sm text-gray-600">OTP sent to</p>
                <p className="text-lg font-bold text-gray-900">+91 {phone}</p>
              </div>

              {/* OTP Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
                  Enter 6-digit OTP
                </label>
                <div className="flex gap-2 justify-center">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength="1"
                      value={digit}
                      onChange={(e) => handleOTPChange(index, e.target.value)}
                      onKeyDown={(e) => handleOTPKeyDown(index, e)}
                      className="w-12 h-14 text-center text-xl font-bold border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:outline-none transition bg-white text-gray-900"
                      autoFocus={index === 0}
                    />
                  ))}
                </div>
              </div>

              {/* Error/Success Messages */}
              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
                >
                  <AlertCircle size={16} />
                  {error}
                </motion.div>
              )}

              {success && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm whitespace-pre-line"
                >
                  <CheckCircle size={16} />
                  {success}
                </motion.div>
              )}

              {/* Verify Button */}
              <button
                onClick={() => handleVerifyOTP(otp.join(''))}
                disabled={loading || otp.some(d => d === '')}
                className="w-full py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Verifying...
                  </>
                ) : (
                  'Verify OTP'
                )}
              </button>

              {/* Resend OTP */}
              <div className="text-center">
                {timer > 0 ? (
                  <p className="text-sm text-gray-600">
                    Resend OTP in <strong className="text-indigo-600">{timer}s</strong>
                  </p>
                ) : (
                  <button
                    onClick={handleResendOTP}
                    disabled={loading}
                    className="text-sm text-indigo-600 hover:text-indigo-700 font-medium disabled:text-gray-400"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              {/* Info Note */}
              <div className="text-center text-xs text-gray-500 mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                📱 Check your SMS for the OTP code
              </div>
            </div>
          )}
        </div>

        {/* Back to App */}
        <div className="text-center mt-6">
          <a href="/" className="text-white hover:underline text-sm">
            ← Back to Home
          </a>
        </div>
      </motion.div>
    </div>
  );
}
