"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  Sparkles,
  Loader2,
  CreditCard,
  User,
  LogOut,
  Check,
  Cloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PRICING_PLANS } from "@/lib/constants";
import { toast } from "sonner";

interface UserProfile {
  name: string | null;
  email: string;
  plan: string;
  aiCredits: number;
  boardCount: number;
}

export function SettingsClient() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const [cloudinaryEnabled, setCloudinaryEnabled] = useState(false);
  const [aiProvider, setAiProvider] = useState("mock");

  useEffect(() => {
    Promise.all([
      fetch("/api/users").then((r) => r.json()),
      fetch("/api/assets/upload").then((r) => r.json()),
      fetch("/api/ai/status").then((r) => r.json()),
    ])
      .then(([user, uploadInfo, aiStatus]) => {
        setProfile(user);
        setName(user.name || "");
        setCloudinaryEnabled(uploadInfo.cloudinaryEnabled);
        setAiProvider(aiStatus.provider || "mock");
      })
      .catch(() => toast.error("Failed to load settings"))
      .finally(() => setLoading(false));
  }, []);

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error("Save failed");
      toast.success("Profile updated");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const upgradePlan = async (plan: string) => {
    setUpgrading(plan);
    try {
      const res = await fetch("/api/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProfile((p) => (p ? { ...p, plan: data.plan, aiCredits: data.aiCredits } : p));
      toast.success(`Upgraded to ${plan} plan!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upgrade failed");
    } finally {
      setUpgrading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="border-b bg-background/80 backdrop-blur-lg sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            MoodBoard AI
          </Link>
          <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>
            <LogOut className="h-4 w-4 mr-1" />
            Sign out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your profile, plan, and workspace preferences
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="h-5 w-5" />
              Profile
            </CardTitle>
            <CardDescription>Your account information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={profile?.email || ""} disabled />
            </div>
            <Button
              onClick={saveProfile}
              disabled={saving}
              className="bg-gradient-to-r from-violet-600 to-indigo-600"
            >
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Profile
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CreditCard className="h-5 w-5" />
              Subscription
            </CardTitle>
            <CardDescription>
              Current plan: <Badge variant="secondary">{profile?.plan}</Badge>
              {" · "}
              {profile?.aiCredits} AI credits remaining
              {" · "}
              {profile?.boardCount} boards
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-4">
              {PRICING_PLANS.filter((p) => p.name !== "Enterprise").map((planOption) => {
                const planKey = planOption.name.toUpperCase();
                const isCurrent = profile?.plan === planKey;
                return (
                  <div
                    key={planOption.name}
                    className={`p-4 rounded-lg border ${
                      isCurrent ? "border-violet-500 bg-violet-50/50" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">{planOption.name}</h3>
                      {isCurrent && (
                        <Badge className="bg-violet-600">Current</Badge>
                      )}
                    </div>
                    <p className="text-2xl font-bold mt-1">
                      {planOption.price}
                      <span className="text-sm font-normal text-muted-foreground">
                        {planOption.period}
                      </span>
                    </p>
                    <ul className="mt-3 space-y-1">
                      {planOption.features.slice(0, 4).map((f) => (
                        <li key={f} className="text-xs flex items-center gap-1">
                          <Check className="h-3 w-3 text-violet-600" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    {!isCurrent && planKey !== "ENTERPRISE" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-4 w-full"
                        onClick={() => upgradePlan(planKey)}
                        disabled={upgrading === planKey}
                      >
                        {upgrading === planKey ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          `Switch to ${planOption.name}`
                        )}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Stripe billing integration coming in Phase 6. Plan switches are simulated for now.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5" />
              AI Engine
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Badge variant={aiProvider !== "mock" ? "default" : "secondary"}>
                {aiProvider === "openai" ? "OpenAI Connected" : aiProvider === "gemini" ? "Gemini Connected" : "Smart Mocks (Demo)"}
              </Badge>
              <p className="text-sm text-muted-foreground">
                {aiProvider === "mock"
                  ? "Add OPENAI_API_KEY or GEMINI_API_KEY to .env for live AI."
                  : "Live AI responses enabled for all assistant features."}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Cloud className="h-5 w-5" />
              Storage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Badge variant={cloudinaryEnabled ? "default" : "secondary"}>
                {cloudinaryEnabled ? "Cloudinary Connected" : "Local Storage"}
              </Badge>
              <p className="text-sm text-muted-foreground">
                {cloudinaryEnabled
                  ? "Images are uploaded to Cloudinary CDN."
                  : "Images stored locally. Add Cloudinary credentials to .env for cloud storage."}
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
