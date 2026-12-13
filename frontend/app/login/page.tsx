"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import AuthShell from "../components/auth/AuthShell";
import LoginForm from "../components/auth/LoginForm";
import { loginClient } from "../lib/auth";
import axios from "axios";
import type { LoginData, User } from "../lib/types";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(data: LoginData) {
    setLoading(true);
    
      try {
            await loginClient(data);
            toast.success("Logged in successfully!");
            router.push("/");
      } catch (error) {
          if (axios.isAxiosError(error)) {
                if (!error.response) {
                    toast.error("Can't reach the server, check your connection.");
                } else if (error.response.status === 401) {
                    toast.error("Please verify your credentials.");
                } else if (error.response.status === 422) {
                    toast.info("Please fill in both fields.");
                } else if ( error.response.status === 429) {
                  const retryAfter = error.response.headers["retry-after"];
                  console.log(error.response.headers);
                  toast.info(`To many Attempts, Retry After ${retryAfter} seconde`);
                } 
                else {
                    toast.error("The server had a problem, try again later.");
                }
          } else {
                    toast.error("Something went wrong.");
          }
      } finally {
        setLoading(false);
      }
  }

  return (
    <AuthShell>
      <LoginForm onSubmit={handleLogin} isLoading={loading} />
    </AuthShell>
  );

}

