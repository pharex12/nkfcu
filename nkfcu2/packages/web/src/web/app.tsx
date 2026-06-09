import { Route, Switch, Redirect } from "wouter";
import { Provider } from "./components/provider";
import { ProtectedRoute } from "./components/protected-route";
import { AgentFeedback } from "@runablehq/website-runtime";

import LandingPage from "./pages/landing";
import LoginPage from "./pages/login";
import SignupPage from "./pages/signup";
import ForgotPasswordPage from "./pages/forgot-password";
import DashboardPage from "./pages/dashboard";
import TransactionsPage from "./pages/transactions";
import AccountsPage from "./pages/accounts";
import TransferPage from "./pages/transfer";
import CardsPage from "./pages/cards";
import SettingsPage from "./pages/settings";
import SecurityPage from "./pages/security";

function App() {
  return (
    <Provider>
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/login" component={LoginPage} />
        <Route path="/signup" component={SignupPage} />
        <Route path="/forgot-password" component={ForgotPasswordPage} />

        <Route path="/dashboard">
          <ProtectedRoute><DashboardPage /></ProtectedRoute>
        </Route>
        <Route path="/transactions">
          <ProtectedRoute><TransactionsPage /></ProtectedRoute>
        </Route>
        <Route path="/accounts">
          <ProtectedRoute><AccountsPage /></ProtectedRoute>
        </Route>
        <Route path="/transfer">
          <ProtectedRoute><TransferPage /></ProtectedRoute>
        </Route>
        <Route path="/cards">
          <ProtectedRoute><CardsPage /></ProtectedRoute>
        </Route>
        <Route path="/settings">
          <ProtectedRoute><SettingsPage /></ProtectedRoute>
        </Route>
        <Route path="/security">
          <ProtectedRoute><SecurityPage /></ProtectedRoute>
        </Route>

        <Route><Redirect to="/" /></Route>
      </Switch>

      {/* Do not remove — off by default, activated by parent iframe via postMessage */}
      {import.meta.env.DEV && <AgentFeedback />}
    </Provider>
  );
}

export default App;
