"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import type { ApiResponse, User } from "@/lib/types";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginResponse = {
  token: string;
  user: User;
};

export function LoginForm() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [email, setEmail] = useState("admin@laundryflow.co.za");
  const [password, setPassword] = useState("password123");
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setIsLoading(true);

      const response = await api.post<ApiResponse<LoginResponse>>(
        "/auth/login",
        {
          email,
          password,
        },
      );

      const authData = response.data.data;

      if (!authData?.token || !authData.user) {
        throw new Error("Login response was missing authentication data.");
      }

      setAuth({
        token: authData.token,
        user: authData.user,
      });

      toast.success("Logged in successfully");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login failed");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md border border-neutral-200 bg-white text-neutral-950 shadow-lg">
      <CardHeader className="space-y-2">
        <CardTitle className="text-3xl font-semibold tracking-tight text-neutral-950">
          LaundryFlow
        </CardTitle>

        <CardDescription className="text-base leading-6 text-neutral-600">
          Sign in to manage customers, laundry orders, pricing and status
          updates.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-sm font-medium text-neutral-800"
            >
              Email address
            </Label>

            <Input
              id="email"
              type="email"
              placeholder="admin@laundryflow.co.za"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="h-11 border-neutral-300 bg-white text-neutral-950 placeholder:text-neutral-400 focus-visible:ring-neutral-950"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="password"
              className="text-sm font-medium text-neutral-800"
            >
              Password
            </Label>

            <Input
              id="password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="h-11 border-neutral-300 bg-white text-neutral-950 placeholder:text-neutral-400 focus-visible:ring-neutral-950"
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="h-11 w-full bg-neutral-950 text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
