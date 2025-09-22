// src/app/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wallet, BarChart3, Plus, TrendingUp } from "lucide-react";
import { useCyonStore } from "@/lib/stores/cyon-store";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { AuthModal } from "@/components/auth/auth-modal";
import { useState } from "react";

export default function HomePage() {
  const [showSignInModal, setShowSignInModal] = useState(false);
  const { holdings, addHolding } = useCyonStore();

  const handleSignInClick = () => {
    setShowSignInModal(true);
  };

  const handleCloseModal = () => {
    setShowSignInModal(false);
  };

  const addSampleHolding = () => {
    addHolding({
      coinId: "bitcoin",
      symbol: "BTC",
      name: "Bitcoin",
      amount: 0.5,
      averageCost: 45000,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-4">
        <Header onSignInClick={handleSignInClick}/>
        <AuthModal isOpen={showSignInModal} onClose={handleCloseModal} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="bg-white/10 border-white/20 backdrop-blur">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-white">
                <Wallet className="h-5 w-5" />
                Holdings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {holdings.length}
              </div>
              <p className="text-slate-300 text-sm">Cryptocurrencies tracked</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20 backdrop-blur">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-white">
                <BarChart3 className="h-5 w-5" />
                Portfolio Value
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-400">
                ${holdings.length > 0 ? "42,350.00" : "0.00"}
              </div>
              <p className="text-slate-300 text-sm">Total portfolio worth</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20 backdrop-blur">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-white">
                <TrendingUp className="h-5 w-5" />
                Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-400">+12.5%</div>
              <p className="text-slate-300 text-sm">24h change</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Portfolio Overview */}
          <Card className="bg-white/10 border-white/20 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-white">Your Portfolio</CardTitle>
              <CardDescription className="text-slate-300">
                {holdings.length === 0
                  ? "Get started by adding your first cryptocurrency holding"
                  : `You have ${holdings.length} crypto holdings`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {holdings.length === 0 ? (
                <div className="text-center py-8">
                  <Wallet className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-400 mb-4">No holdings yet</p>
                  <Button onClick={addSampleHolding} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Sample Bitcoin
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {holdings.map((holding) => (
                    <div
                      key={holding.id}
                      className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                    >
                      <div>
                        <div className="font-medium text-white">
                          {holding.name} ({holding.symbol})
                        </div>
                        <div className="text-sm text-slate-300">
                          {holding.amount} {holding.symbol}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-medium">
                          $
                          {(
                            holding.amount * holding.averageCost
                          ).toLocaleString()}
                        </div>
                        <div className="text-sm text-slate-300">
                          Avg: ${holding.averageCost.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                  <Button
                    onClick={addSampleHolding}
                    variant="outline"
                    className="w-full gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Add Another Holding
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-white">Features</CardTitle>
              <CardDescription className="text-slate-300">
                What makes this dashboard special
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Badge className="mt-1">✨</Badge>
                  <div>
                    <div className="font-medium text-white">
                      Real-time Tracking
                    </div>
                    <div className="text-sm text-slate-300">
                      Live cryptocurrency prices and portfolio updates
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Badge className="mt-1">🔒</Badge>
                  <div>
                    <div className="font-medium text-white">Secure Storage</div>
                    <div className="text-sm text-slate-300">
                      Your data stays in your browser - complete privacy
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Badge className="mt-1">📊</Badge>
                  <div>
                    <div className="font-medium text-white">
                      Advanced Analytics
                    </div>
                    <div className="text-sm text-slate-300">
                      Detailed performance metrics and profit/loss tracking
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Badge className="mt-1">🚀</Badge>
                  <div>
                    <div className="font-medium text-white">
                      Modern Tech Stack
                    </div>
                    <div className="text-sm text-slate-300">
                      Next.js 15, TypeScript, Zustand, Tailwind CSS
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Footer />
      </div>
    </div>
  );
}
