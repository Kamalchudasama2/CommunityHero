import React, { useState, useEffect } from "react";
import { 
  X, 
  Mail, 
  Lock, 
  User, 
  Check, 
  Sparkles, 
  LogIn, 
  Chrome, 
  AlertCircle,
  HelpCircle
} from "lucide-react";
import { auth, googleProvider, syncUserProfile, mapAuthError } from "../firebase";
import { 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile
} from "firebase/auth";
import { UserProfile } from "../types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (userProfile: UserProfile) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"citizen" | "worker" | "moderator" | "authority">("citizen");
  
  // Status/Error States
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showTroubleshoot, setShowTroubleshoot] = useState(false);

  // Monitor network state
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isOpen) return null;

  const resetStates = () => {
    setError(null);
    setSuccess(null);
    setLoading(false);
    setShowTroubleshoot(false);
  };

  // 1. Google Sign-In
  const handleGoogleSignIn = async () => {
    resetStates();
    
    if (!navigator.onLine) {
      setError("You are currently offline. Please restore your network connection before signing in.");
      return;
    }

    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const isUserAdmin = result.user.email?.toLowerCase() === "kamalchudasama6@gmail.com" || result.user.email?.toLowerCase() === "admin@gmail.com";
      const profile = await syncUserProfile(result.user, { role: isUserAdmin ? "authority" : role });
      setSuccess("Successfully synchronized and authenticated with Google!");
      
      setTimeout(() => {
        onAuthSuccess({
          ...profile,
          role: isUserAdmin ? "authority" : profile.role
        });
        onClose();
      }, 1000);
    } catch (err: any) {
      const friendlyMessage = mapAuthError(err);
      setError(friendlyMessage);
      
      // If popup is closed, blocked, or cookies are disabled, trigger troubleshooting tips
      if (
        err?.code === "auth/popup-closed-by-user" || 
        err?.code === "auth/popup-blocked" || 
        err?.code === "auth/web-storage-unsupported" ||
        friendlyMessage.includes("iframe") || 
        friendlyMessage.includes("storage")
      ) {
        setShowTroubleshoot(true);
      }
    } finally {
      setLoading(false);
    }
  };

  // 2. Email / Password Login
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetStates();

    const enteredEmail = email.trim().toLowerCase();
    
    // Admin Local Interceptor for fast testing & evaluation
    if (
      (enteredEmail === "admin" || enteredEmail === "admin@gmail.com" || enteredEmail === "kamalchudasama6@gmail.com") && 
      password === "admin@123"
    ) {
      setSuccess("Welcome back, Admin!");
      const adminProfile: UserProfile = {
        id: "admin-user",
        name: enteredEmail === "kamalchudasama6@gmail.com" ? "Kamal Chudasama" : "Admin",
        email: enteredEmail === "admin" ? "admin@gmail.com" : enteredEmail,
        role: "authority" as const,
        points: 9999,
        reputation: 100,
        badges: ["Super Admin", "Central Command"],
        solvedCount: 150,
        reportedCount: 0
      };
      setTimeout(() => {
        onAuthSuccess(adminProfile);
        onClose();
      }, 1000);
      return;
    }

    if (!navigator.onLine) {
      setError("You are currently offline. Please restore your network connection before signing in.");
      return;
    }

    if (!email || !password) {
      setError("Please fill in both email and password credentials.");
      return;
    }

    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim(), password);
      const isUserAdmin = result.user.email?.toLowerCase() === "kamalchudasama6@gmail.com" || result.user.email?.toLowerCase() === "admin@gmail.com";
      const profile = await syncUserProfile(result.user, isUserAdmin ? { role: "authority" } : undefined);
      setSuccess("Welcome back, Citizen Hero!");
      
      setTimeout(() => {
        onAuthSuccess({
          ...profile,
          role: isUserAdmin ? "authority" : profile.role
        });
        onClose();
      }, 1000);
    } catch (err: any) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  // 3. Email / Password Sign Up
  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    resetStates();

    if (!navigator.onLine) {
      setError("You are currently offline. Please restore your network connection before registering.");
      return;
    }

    if (!email || !password || !name) {
      setError("All fields (Name, Email, Password) are required for registration.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(result.user, { displayName: name.trim() });
      
      // Synchronize initial record to Cloud Firestore
      const profile = await syncUserProfile(result.user, { 
        name: name.trim(), 
        email: email.trim(), 
        role, 
        points: 150, // Welcome gift reputation point boost
        reputation: 95 
      });

      setSuccess("Account successfully created and synchronized to Firebase Cloud!");
      
      setTimeout(() => {
        onAuthSuccess(profile);
        onClose();
      }, 1000);
    } catch (err: any) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-md border border-slate-200 overflow-hidden shadow-2xl flex flex-col relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Decoration Banner */}
        <div className="bg-slate-900 text-white p-6 relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <LogIn className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg font-display tracking-tight">Access Hyperlocal Hub</h3>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Secure Cloud Identity</p>
            </div>
          </div>
        </div>

        {/* Offline Warning Banner */}
        {!isOnline && (
          <div className="bg-amber-500 text-slate-950 px-4 py-2 text-center text-xs font-semibold flex items-center justify-center gap-1.5 animate-pulse">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Working in offline fallback. Cloud features are paused.</span>
          </div>
        )}

        <div className="p-6 space-y-5">
          {/* Sign In & Sign Up Navigation Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/60">
            <button
              onClick={() => { setActiveTab("login"); resetStates(); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition uppercase ${
                activeTab === "login" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setActiveTab("signup"); resetStates(); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition uppercase ${
                activeTab === "signup" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Sign Up / Register
            </button>
          </div>

          {/* User Feedback Notifications */}
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex gap-2.5 items-start text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Authentication issue</p>
                <p className="leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          {success && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex gap-2.5 items-start text-xs text-emerald-800">
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="font-medium leading-relaxed">{success}</p>
            </div>
          )}

          {/* Interactive Troubleshooting Guide for Complex Failure Cases */}
          {showTroubleshoot && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-slate-700 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-amber-800">
                <HelpCircle className="w-4 h-4" />
                <span>Iframe Popup Troubleshooting</span>
              </div>
              <p className="leading-relaxed">
                Browsers often block popups inside code-sandbox iframes. Please perform the following steps to authenticate successfully:
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-600 pl-1">
                <li>Click the <strong className="text-slate-800">"Open in new tab"</strong> button in the top right corner of the browser preview toolbar.</li>
                <li>Ensure third-party cookies are enabled or try using <strong className="text-slate-800">Email/Password</strong> registration instead.</li>
              </ul>
            </div>
          )}

          {/* Login Form */}
          {activeTab === "login" && (
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div className="space-y-1 text-left">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. citizen@example.com"
                    disabled={loading || !isOnline}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    disabled={loading || !isOnline}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition disabled:opacity-60"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !isOnline}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-450 text-white font-bold rounded-xl text-xs transition uppercase flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-blue-500/10"
              >
                <LogIn className="w-4 h-4" />
                {loading ? "Signing in..." : "Sign In with Email"}
              </button>
            </form>
          )}

          {/* Registration / Sign Up Form */}
          {activeTab === "signup" && (
            <form onSubmit={handleEmailSignUp} className="space-y-4">
              <div className="space-y-1 text-left">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ravi Kumar"
                    disabled={loading || !isOnline}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. ravi.kumar@domain.com"
                    disabled={loading || !isOnline}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Create Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    disabled={loading || !isOnline}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Select Platform Role</label>
                <select
                  value={role}
                  onChange={(e: any) => setRole(e.target.value)}
                  disabled={loading || !isOnline}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:ring-1 focus:ring-blue-500 transition disabled:opacity-60"
                >
                  <option value="citizen">Citizen Reporter</option>
                  <option value="worker">Municipal Field Specialist</option>
                  <option value="moderator">Verification Moderator</option>
                  <option value="authority">Regional Public Authority</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading || !isOnline}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-450 text-white font-bold rounded-xl text-xs transition uppercase flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <Sparkles className="w-4 h-4" />
                {loading ? "Creating Profile..." : "Register & Sync Cloud"}
              </button>
            </form>
          )}

          {/* Federated Auth Divider */}
          <div className="relative flex py-1.5 items-center">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-4 text-[9px] text-slate-400 font-bold uppercase font-mono tracking-wider">or continue with</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          {/* Google SSO Login */}
          <button
            onClick={handleGoogleSignIn}
            disabled={loading || !isOnline}
            className="w-full py-2.5 border border-slate-200 hover:bg-slate-50 disabled:bg-slate-50 disabled:opacity-60 text-slate-700 font-bold rounded-xl text-xs transition uppercase flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Chrome className="w-4 h-4 text-red-500 shrink-0" />
            Sign In with Google
          </button>
        </div>

        {/* Footer Privacy Info */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 text-[10px] text-slate-400 text-center leading-relaxed">
          🔒 Secure identity system. Synchronizes regional data views, reputation karma, and municipal digital twin reports.
        </div>
      </div>
    </div>
  );
}
