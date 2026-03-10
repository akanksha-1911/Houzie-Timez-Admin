import { BrowserRouter as Router, Routes, Route } from "react-router";
import { lazy, Suspense } from "react";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import ProtectedRoute from "./components/common/ProtectedRoute";
import LoadingSpinner from "./components/common/LoadingSpinner";
import ErrorBoundary from "./components/common/ErrorBoundary";
import { useRoutePreloader } from "./hooks/useRoutePreloader";
import SliderManagement from "./pages/Slider/components/SliderManagement";

/* ---------- Lazy Loader with Retry ---------- */
const lazyWithRetry = (componentImport: () => Promise<any>) =>
  lazy(async () => {
    try {
      return await componentImport();
    } catch (error) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return componentImport();
    }
  });

/* ---------- Pages ---------- */
const SubscriptionPlanMain = lazyWithRetry(() => import("./pages/SubscriptionPlans/SubscriptionPlanMain"));
const HostManagementMain = lazyWithRetry(() => import("./pages/HostManagement/HostManagementMain"));
const UserProfilesMain = lazyWithRetry(() => import("./pages/UserProfile/UserProfilesMain"));
const GameManagementMain = lazyWithRetry(() => import("./pages/GameManagement/GameManagementMain"));
const KYCPendingMain = lazyWithRetry(() => import("./pages/Kyc/KYCPendingMain"));
const SignIn = lazyWithRetry(() => import("./pages/AuthPages/SignIn"));
const SignUp = lazyWithRetry(() => import("./pages/AuthPages/SignUp"));
const SignOut = lazyWithRetry(() => import("./pages/AuthPages/components/SignOut"));
const PlayerTables = lazyWithRetry(() => import("./pages/UserManagement/PlayerTables"));
const Home = lazyWithRetry(() => import("./pages/Dashboard/Home"));
const SubscriptionReqMain = lazyWithRetry(() => import("./pages/SubscriptionRequest/SubscriptionReqMain"));
const TransactionsMainTable = lazyWithRetry(() => import("./pages/Transactions/TransactionsMainTable"));
const ReferralMain = lazyWithRetry(() => import("./pages/ReferralOverview/Tables/ReferralOverview"));
const PointRulesMain = lazyWithRetry(() => import("./pages/ReferralPointsRule/PointRulesMain"));
const ReferralActivityMain = lazyWithRetry(() => import("./pages/ReferralActivityLog/ReferralActivityMain"));
const AnnouncementsMain = lazyWithRetry(() => import("./pages/Notifications/NotificationMain"));
const FAQMain = lazyWithRetry(() => import("./pages/FAQ/FAQMain"));
const LiveGameRoom = lazyWithRetry(() => import("./pages/Live/LiveGameRoom"));
const BasicTableOne = lazyWithRetry(() => import("./components/tables/BasicTableOne"));
const ClaimPatternsMain = lazyWithRetry(() => import("./pages/Patterns/ClaimPatternsMain"));

/* ---------- App Content ---------- */
const AppContent: React.FC = () => {
  return (
    <ErrorBoundary>
      <Router>
        <ScrollToTop />
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/signout" element={<SignOut />} />

            {/* Protected Routes */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <AppRoutes />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
      </Router>
    </ErrorBoundary>
  );
};

/* ---------- Protected App Routes ---------- */
const AppRoutes: React.FC = () => {
  useRoutePreloader();

  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* Dashboard */}
        <Route index element={<Home />} />

        {/* User Management */}
        <Route path="profile" element={<UserProfilesMain />} />
        <Route path="host" element={<HostManagementMain />} />
        <Route path="players" element={<PlayerTables />} />

        {/* Game Management */}
        <Route path="game" element={<GameManagementMain />} />
        <Route path="live/:gameId" element={<LiveGameRoom />} />

        {/* Subscription & Payments */}
        <Route path="plans" element={<SubscriptionPlanMain />} />
        <Route path="subscription-request" element={<SubscriptionReqMain />} />
        <Route path="transactions" element={<TransactionsMainTable />} />

        {/* Referral System */}
        <Route path="referral/overview" element={<ReferralMain />} />
        <Route path="referral/activity" element={<ReferralActivityMain />} />
        <Route path="referral/rules" element={<PointRulesMain />} />

        {/* Content */}
        <Route path="notifications" element={<AnnouncementsMain />} />
        <Route path="faq" element={<FAQMain />} />

        {/*Sliders */}
        <Route path="sliders" element={<SliderManagement/>}/>
        {/* Utilities */}
        <Route path="create-patterns" element={<ClaimPatternsMain />} />
        <Route path="kyc/pending" element={<KYCPendingMain />} />
        <Route path="basic-tables" element={<BasicTableOne />} />
      </Route>
    </Routes>
  );
};

export default function App() {
  return <AppContent />;
}
