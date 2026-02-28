import { DEV_AUTH_BYPASS, SHOW_DEV_INDICATOR } from '@/config/devConfig';
import { useAuth } from '@/context/AuthContext';

/**
 * DevModeIndicator
 * 
 * Visual indicator shown when DEV_AUTH_BYPASS is enabled
 * Helps prevent accidental production deployment with auth disabled
 */
const DevModeIndicator = () => {
  const { user } = useAuth();

  // Only show if dev bypass is active and indicator is enabled
  if (!DEV_AUTH_BYPASS || !SHOW_DEV_INDICATOR) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-2 text-center text-sm font-medium shadow-lg">
      <div className="flex items-center justify-center gap-2">
        <span className="text-lg">🔓</span>
        <span>DEV MODE — AUTH DISABLED</span>
        {user && (
          <span className="opacity-75">
            | User: {user.email} ({user.role})
          </span>
        )}
      </div>
    </div>
  );
};

export default DevModeIndicator;
