import { Button } from "../ui/button";
import { useAuth } from "@/contexts/auth-context";
import { LogOut, User } from "lucide-react";

interface HeaderProps {
  onSignInClick: () => void;
}

export function Header({ onSignInClick }: HeaderProps) {
  const { user, signOut, loading } = useAuth();

  const handleSignOut = async () => {
    try {
      const result = await signOut();
      if (!result.success) {
        console.error('Sign out failed:', result.message);
      }
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  if (loading) {
    return (
      <header className="flex flex-row items-center justify-between mb-12">
        <h1 className="text-3xl font-bold text-white mb-4">Cyon</h1>
        <div className="text-white">Loading...</div>
      </header>
    );
  }

  return (
    <header className="flex flex-row items-center justify-between mb-12">
      <h1 className="text-3xl font-bold text-white mb-4">Cyon</h1>
      {user ? (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-white">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Welcome, {user.email}</span>
            <span className="sm:hidden">Welcome</span>
          </div>
          <Button
            size="lg"
            variant="outline"
            className="text-base gap-2"
            onClick={handleSignOut}
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </Button>
        </div>
      ) : (
        <Button size="lg" className="text-base" onClick={onSignInClick}>
          Sign In
        </Button>
      )}
    </header>
  );
}
