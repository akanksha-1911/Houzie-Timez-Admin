import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

// Route priority levels
const PRIORITY = {
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low'
} as const;

const routeComponents: Record<string, {
  loader: () => Promise<any>;
  priority: typeof PRIORITY[keyof typeof PRIORITY];
  dependencies?: string[];
}> = {
  // High priority - critical pages
  '/': { 
    loader: () => import('../pages/Dashboard/Home'),
    priority: PRIORITY.HIGH 
  },
  '/profile': { 
    loader: () => import('../pages/UserProfile/UserProfilesMain'),
    priority: PRIORITY.HIGH 
  },
  
  // Medium priority - frequently used pages
  '/host': { 
    loader: () => import('../pages/HostManagement/HostManagementMain'),
    priority: PRIORITY.MEDIUM 
  },
  '/Players': { 
    loader: () => import('../pages/UserManagement/PlayerTables'),
    priority: PRIORITY.MEDIUM 
  },
  '/Game': { 
    loader: () => import('../pages/GameManagement/GameManagementMain'),
    priority: PRIORITY.MEDIUM 
  },
  '/Plans': { 
    loader: () => import('../pages/SubscriptionPlans/SubscriptionPlanMain'),
    priority: PRIORITY.MEDIUM 
  },
  '/transactions': { 
    loader: () => import('../pages/Transactions/TransactionsMainTable'),
    priority: PRIORITY.MEDIUM 
  },
  
  '/subscription-request': { 
    loader: () => import('../pages/SubscriptionRequest/SubscriptionReqMain'),
    priority: PRIORITY.LOW 
  },
  '/notifications': { 
    loader: () => import('../pages/Notifications/NotificationMain'),
    priority: PRIORITY.LOW 
  },
  '/faq': { 
    loader: () => import('../pages/FAQ/FAQMain'),
    priority: PRIORITY.LOW 
  },
  '/referral/overview': { 
    loader: () => import('../pages/ReferralOverview/Tables/ReferralOverview'),
    priority: PRIORITY.LOW 
  },
  '/referral/activity': { 
    loader: () => import('../pages/ReferralActivityLog/ReferralActivityMain'),
    priority: PRIORITY.LOW 
  },
  '/referral/rules': { 
    loader: () => import('../pages/ReferralPointsRule/PointRulesMain'),
    priority: PRIORITY.LOW 
  },
  '/live': { 
    loader: () => import('../pages/Live/LiveGameRoom'),
    priority: PRIORITY.LOW 
  },
  '/basic-tables': { 
    loader: () => import('../components/tables/BasicTableOne'),
    priority: PRIORITY.LOW 
  },
  '/create-patterns': { 
    loader: () => import('../pages/Patterns/ClaimPatternsMain'),
    priority: PRIORITY.LOW 
  },
  '/kyc/pending': { 
    loader: () => import('../pages/Kyc/KYCPendingMain'),
    priority: PRIORITY.LOW 
  },
};

export const useRoutePreloader = () => {
  const location = useLocation();
  const preloadedRoutes = useRef<Set<string>>(new Set());

  const preloadRoute = (path: string) => {
    // Skip if already preloaded
    if (preloadedRoutes.current.has(path)) return;
    
    const routeConfig = routeComponents[path];
    if (routeConfig) {
      preloadedRoutes.current.add(path);
      
      // Use requestIdleCallback for non-critical preloading
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(() => {
          routeConfig.loader().catch(console.error);
        });
      } else {
        // Fallback for browsers that don't support requestIdleCallback
        setTimeout(() => {
          routeConfig.loader().catch(console.error);
        }, 100);
      }
    }
  };

  useEffect(() => {
    const currentPath = location.pathname;
    
    // Preload current route immediately
    preloadRoute(currentPath);

    // Preload related routes based on priority
    const highPriorityRoutes = Object.entries(routeComponents)
      .filter(([_, config]) => config.priority === PRIORITY.HIGH)
      .map(([path]) => path);

    const mediumPriorityRoutes = Object.entries(routeComponents)
      .filter(([_, config]) => config.priority === PRIORITY.MEDIUM)
      .map(([path]) => path);

    // Preload high priority routes
    highPriorityRoutes.forEach(route => {
      if (route !== currentPath) {
        preloadRoute(route);
      }
    });

    // Preload medium priority routes with delay
    setTimeout(() => {
      mediumPriorityRoutes.forEach(route => {
        if (route !== currentPath && !preloadedRoutes.current.has(route)) {
          preloadRoute(route);
        }
      });
    }, 2000);

    // Preload low priority routes when idle
    if ('requestIdleCallback' in window) {
      (window as any).requestIdleCallback(() => {
        Object.entries(routeComponents).forEach(([path, config]) => {
          if (config.priority === PRIORITY.LOW && 
              path !== currentPath && 
              !preloadedRoutes.current.has(path)) {
            preloadRoute(path);
          }
        });
      });
    }

  }, [location.pathname]);

  return null;
};