import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getRole, hasAcceptedDisclaimer } from '@/lib/storage';
import { DEV_AUTH_BYPASS } from '@/config/devConfig';

/**
 * FlowGuard - Enforces the mandatory app entry flow
 * 
 * FLOW: Splash → Role Selection → Disclaimer → Home
 * 
 * This component ensures users cannot bypass the flow via:
 * - Deep links
 * - Back button
 * - Direct URL navigation
 * - Page refresh
 * 
 * 🔓 DEV MODE: Flow enforcement is disabled when DEV_AUTH_BYPASS is enabled
 */

interface FlowGuardProps {
  children: React.ReactNode;
}

const FlowGuard = ({ children }: FlowGuardProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // 🔓 DEV MODE BYPASS: Skip all flow enforcement
    if (DEV_AUTH_BYPASS) {
      const role = getRole();
      
      // If no role selected, allow access to role selection page
      if (!role && location.pathname === '/role') {
        return;
      }
      
      // If no role selected, redirect to role selection
      if (!role && location.pathname !== '/role') {
        navigate('/role', { replace: true });
        return;
      }
      
      // If role is selected, redirect from splash/role/disclaimer/auth to home
      const devBypassPaths = ['/', '/role', '/disclaimer', '/login', '/register'];
      if (devBypassPaths.includes(location.pathname)) {
        navigate('/home', { replace: true });
      }
      return;
    }

    const currentPath = location.pathname;

    // Allow splash screen always (entry point)
    if (currentPath === '/') {
      return;
    }

    // Get persistent state
    const role = getRole();
    const disclaimerAccepted = hasAcceptedDisclaimer();

    // Public routes that don't require flow completion
    const publicRoutes = ['/login', '/register', '/about', '/privacy'];
    const isPublicRoute = publicRoutes.includes(currentPath);

    if (isPublicRoute) {
      return; // Allow access to public routes
    }

    // ENFORCE FLOW RULES
    
    // Rule 1: No role selected → must go to role selection
    if (!role) {
      if (currentPath !== '/role') {
        navigate('/role', { replace: true });
      }
      return;
    }

    // Rule 2: Role selected but disclaimer not accepted → must accept disclaimer
    if (!disclaimerAccepted) {
      if (currentPath !== '/disclaimer') {
        navigate('/disclaimer', { replace: true });
      }
      return;
    }

    // Rule 3: Both role and disclaimer completed → allow access to app
    // User can navigate freely within the app
    
  }, [location.pathname, navigate]);

  return <>{children}</>;
};

export default FlowGuard;
