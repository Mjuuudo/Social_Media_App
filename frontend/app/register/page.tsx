"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import AuthShell from "../components/auth/AuthShell";
import RegisterForm from "../components/auth/RegisterForm";
import type { RegisterData, User } from "../lib/types";
import { Register } from "../lib/auth"
import axios from "axios";
import { registerClient } from "../lib/auth";






export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleRegister(data: RegisterData) {
    setLoading(true);

    try {
      const response = await  registerClient ( data );

      toast.success("Account Created Successfully, Redirect to Login");
      router.push("/login");

    } catch ( error ) {
      if ( axios.isAxiosError( error )) {
        if (error.response?.status == 422) {
          toast.error("Check Your Fields they Are Not Valid");

        } else if ( error.response?.status == 409 ) {
          toast.info("Username Or Email Aleready Exists In Our recodrds");

        } else {
          toast.error("Internal Network Error !");
        }
      } else {
        toast.error( "Internal Server Error !");
      }
    } finally {
      setLoading(false);
    }
    
  }

  return (
    <AuthShell>
      <RegisterForm onSubmit={handleRegister} isLoading={loading} />
    </AuthShell>
  );
}
