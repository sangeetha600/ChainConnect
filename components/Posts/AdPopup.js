import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  FaTimes, 
  FaEthereum, 
  FaLock,
  FaSuitcase,
  FaCar,
  FaMotorcycle,
  FaMobile,
  FaCoffee
} from 'react-icons/fa';

// Icon mapping for dynamic icons - Only working ads
const ICON_MAP = {
  // Working brand icons
  'FaSuitcase': FaSuitcase,  // American Tourister
  'FaCar': FaCar,            // Toyota
  'FaMotorcycle': FaMotorcycle, // Kawasaki
  'FaMobile': FaMobile,      // Samsung
  'FaCoffee': FaCoffee,      // Starbucks
  // Fallback
  'FaEthereum': FaEthereum,
};

const AdPopup = ({ isOpen, onClose, onProceedToTransaction, postData, adData }) => {
  const [countdown, setCountdown] = useState(5);
  const [isButtonEnabled, setIsButtonEnabled] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Ensure component is mounted (for SSR compatibility)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Countdown timer
  useEffect(() => {
    if (isOpen && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);

      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      setIsButtonEnabled(true);
    }
  }, [isOpen, countdown]);

  // Reset state when popup opens
  useEffect(() => {
    if (isOpen) {
      setCountdown(5);
      setIsButtonEnabled(false);
      // Prevent body scroll when modal is open
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'hidden';
      }
    } else {
      // Restore body scroll when modal is closed
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'unset';
      }
    }

    // Cleanup on unmount
    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'unset';
      }
    };
  }, [isOpen]);

  const handleProceed = () => {
    // Track ad interaction
    if (typeof window !== 'undefined' && window.adService && adData?.id) {
      window.adService.trackAdInteraction(adData.id, 'proceed');
    }
    onProceedToTransaction();
  };

  const handleClose = () => {
    // Track ad interaction
    if (typeof window !== 'undefined' && window.adService && adData?.id) {
      window.adService.trackAdInteraction(adData.id, 'close');
    }
    onClose();
  };

  // Don't render anything if not mounted (SSR)
  if (!mounted) return null;

  // Don't render if not open
  if (!isOpen) return null;

  // Use provided ad data or fallback to your original static content
  const ad = adData || {
    title: 'Sponsored by ChainConnect',
    subtitle: 'Connecting communities on-chain',
    headerIcon: 'FaEthereum',
    headerGradient: 'from-blue-600 via-purple-600 to-indigo-700',
    adIcon: 'FaEthereum',
    adIconGradient: 'from-blue-500 to-purple-600',
    adTitle: 'Power Your Posts with Blockchain',
    adDescription: 'Your post will be securely stored on the blockchain, ensuring permanent visibility and ownership. Join thousands of users building the decentralized future!',
    features: [
      'Permanent, censorship-resistant storage',
      'Earn tokens for quality content',
      'True ownership of your content'
    ],
    buttonText: 'Proceed to MetaMask',
    buttonGradient: 'from-blue-600 to-purple-600',
    footerText: 'This will open MetaMask to confirm your transaction'
  };

  // Get header icon component
  const HeaderIcon = ICON_MAP[ad.headerIcon] || FaEthereum;

  // Get ad icon - simplified version
  const renderAdIcon = () => {
    const IconComponent = ICON_MAP[ad.adIcon] || FaEthereum;
    return <IconComponent className="w-10 h-10 text-white" />;
  };

  const modalContent = (
    <div 
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{ zIndex: 99999 }}
    >
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />
      
      {/* Popup */}
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
        >
          <FaTimes className="w-4 h-4 text-gray-600" />
        </button>

        {/* Dynamic Header */}
        <div className={`bg-gradient-to-r ${ad.headerGradient} p-6 text-white`}>
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <HeaderIcon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold">{ad.title}</h3>
              <p className="text-opacity-80 text-white text-sm">{ad.subtitle}</p>
            </div>
          </div>
        </div>

        {/* Dynamic Ad Content */}
        <div className="p-6">
          <div className="text-center mb-6">
            <div className={`w-20 h-20 bg-gradient-to-br ${ad.adIconGradient} rounded-2xl mx-auto mb-4 flex items-center justify-center`}>
              {renderAdIcon()}
            </div>
            <h4 className="text-lg font-semibold text-gray-800 mb-2">
              {ad.adTitle}
            </h4>
            <p className="text-gray-600 text-sm leading-relaxed">
              {ad.adDescription}
            </p>
          </div>

          {/* Dynamic Features */}
          <div className="space-y-3 mb-6">
            {ad.features?.map((feature, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span className="text-sm text-gray-700">{feature}</span>
              </div>
            ))}
          </div>

          {/* Post Preview */}
          {postData && postData.description && (
            <div className="bg-gray-50 rounded-2xl p-4 mb-6">
              <p className="text-xs text-gray-500 mb-2">Your post preview:</p>
              <p className="text-sm text-gray-800 line-clamp-3">{postData.description}</p>
            </div>
          )}

          {/* Dynamic Action Button */}
          <button
            onClick={handleProceed}
            disabled={!isButtonEnabled}
            className={`w-full py-4 rounded-2xl font-semibold text-white transition-all duration-200 flex items-center justify-center space-x-2 ${
              isButtonEnabled
                ? `bg-gradient-to-r ${ad.buttonGradient} hover:shadow-xl transform hover:scale-[1.02] shadow-lg`
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            {!isButtonEnabled && <FaLock className="w-4 h-4" />}
            <span>
              {isButtonEnabled 
                ? (ad.buttonText || 'Proceed to MetaMask')
                : `Wait ${countdown}s to continue`
              }
            </span>
            {isButtonEnabled && <HeaderIcon className="w-4 h-4" />}
          </button>

          <p className="text-xs text-gray-500 text-center mt-3">
            {ad.footerText || 'This will open MetaMask to confirm your transaction'}
          </p>
        </div>
      </div>
    </div>
  );

  // Render portal to document body
  if (typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
};

export default AdPopup;