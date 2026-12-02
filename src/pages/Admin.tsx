import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { LogIn, Database, LogOut, Map, CalendarDays, Eye, EyeOff, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ReviewsManager from "@/components/admin/ReviewsManager";
import GoogleReviewsStatus from "@/components/admin/GoogleReviewsStatus";
import SitesManager from "@/components/admin/SitesManager";
import ScheduledToursManager from "@/components/admin/ScheduledToursManager";
import { useToast } from "@/components/ui/use-toast";

import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";

const Admin = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<"reviews" | "sites" | "scheduledTours">("reviews");
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, username, password);
      toast({
        title: "Login Successful",
        description: "Welcome to the JapLan Tours Admin Panel",
      });
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid email or password",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUsername("");
      setPassword("");
      setShowPassword(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log out",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return <div className="min-h-screen bg-muted/30 flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-card rounded-2xl shadow-xl p-8 border border-border">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-serif font-bold text-foreground">Admin Login</h1>
            <p className="text-muted-foreground mt-2">Sign in to manage JapLan Tours content</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="username">Email Address</Label>
              <Input 
                id="username" 
                type="email"
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                required 
                placeholder="Enter your admin email"
                autoComplete="username"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  title={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:brightness-110 gap-2">
              <LogIn size={18} /> Sign In
            </Button>
          </form>

          <Button asChild variant="outline" className="w-full mt-3 gap-2">
            <Link to="/">
              <Home size={18} /> Go to Home Page
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-card border-b border-border sticky top-0 z-30 shadow-sm">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold font-serif">JapLan Tours</span>
            <span className="text-xs font-semibold tracking-wider text-accent uppercase px-2 py-1 bg-accent/10 rounded-full">
              Admin Portal
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
              <Link to="/">
                <Home size={16} /> Home
              </Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2 text-muted-foreground hover:text-foreground">
              <LogOut size={16} /> Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar Tabs */}
          <div className="w-full md:w-64 shrink-0 space-y-2">
            <Button 
              variant={activeTab === "reviews" ? "secondary" : "ghost"} 
              className={`w-full justify-start gap-3 ${activeTab === "reviews" ? "bg-accent/10 text-accent font-semibold" : ""}`}
              onClick={() => setActiveTab("reviews")}
            >
              <Database size={18} /> Manage Reviews
            </Button>
            <Button 
              variant={activeTab === "sites" ? "secondary" : "ghost"} 
              className={`w-full justify-start gap-3 ${activeTab === "sites" ? "bg-accent/10 text-accent font-semibold" : ""}`}
              onClick={() => setActiveTab("sites")}
            >
              <Map size={18} /> Heritage Sites
            </Button>
            <Button 
              variant={activeTab === "scheduledTours" ? "secondary" : "ghost"} 
              className={`w-full justify-start gap-3 ${activeTab === "scheduledTours" ? "bg-accent/10 text-accent font-semibold" : ""}`}
              onClick={() => setActiveTab("scheduledTours")}
            >
              <CalendarDays size={18} /> Scheduled Tours
            </Button>
          </div>
          
          {/* Main Content Area */}
          <div className="flex-1 bg-card rounded-2xl shadow-sm border border-border p-6 md:p-8">
            {activeTab === "reviews" && (
              <>
                <GoogleReviewsStatus />
                <ReviewsManager />
              </>
            )}
            {activeTab === "sites" && <SitesManager />}
            {activeTab === "scheduledTours" && <ScheduledToursManager />}
          </div>
          
        </div>
      </main>
    </div>
  );
};

export default Admin;
