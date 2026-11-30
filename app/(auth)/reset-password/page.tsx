"use client";

import { useChangePassword, useVerifyResetToken } from "@/api/auth";
import { Button, Card, Input } from "@/components/ui";
import { useAuth } from "@/hooks/use-auth";
import {
  deleteCrossSubdomainCookie,
  getCrossSubdomainCookie,
  setCrossSubdomainCookie,
} from "@/lib/utils";
import { AxiosError } from "axios";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { toast } from "react-toastify";

type Props = {};

type Values = {
  token: string;
  newPassword: string;
  confirmPassword: string;
};

const defaultValues: Values = {
  token: "",
  newPassword: "",
  confirmPassword: "",
};

const RESET_TOKEN_KEY = "reset_password_token";

type TokenStatus = "verifying" | "valid" | "invalid";

const session_id = crypto.randomUUID();

const ResetPassword = (props: Props) => {
  const [formValues, setFormValues] = useState<Values>(defaultValues);
  const [tokenStatus, setTokenStatus] = useState<TokenStatus>("verifying");
  const {
    mutateAsync: changePassword,
    isPending: isChangePending,
    error: changeError,
  } = useChangePassword();
  const { mutateAsync: verifyToken } = useVerifyResetToken();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const urlToken = searchParams.get("token");

    if (urlToken) {
      sessionStorage.setItem(RESET_TOKEN_KEY, urlToken);
      setFormValues((prev) => ({ ...prev, token: urlToken }));
      router.replace(pathname);
      return;
    }

    const stored = sessionStorage.getItem(RESET_TOKEN_KEY);
    if (stored) {
      setFormValues((prev) => ({ ...prev, token: stored }));
    } else {
      setTokenStatus("invalid");
    }
  }, [searchParams, pathname, router]);

  useEffect(() => {
    if (!formValues.token) return;

    let cancelled = false;
    setTokenStatus("verifying");

    verifyToken(formValues.token)
      .then(() => {
        if (!cancelled) setTokenStatus("valid");
      })
      .catch(() => {
        if (!cancelled) {
          sessionStorage.removeItem(RESET_TOKEN_KEY);
          setTokenStatus("invalid");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [formValues.token]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;

    setFormValues((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const { newPassword, confirmPassword } = formValues;

    if (!newPassword || !confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    } else {
      if (newPassword !== confirmPassword) {
        toast.error("Passwords do not match");
        return;
      } else {
        try {
          const res = await changePassword(formValues);
          if (res.status == 200 || res.status == 201) {
            toast.success(`Password changed successfully`, {
              position: "top-right",
              autoClose: 2000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
            });
            sessionStorage.removeItem(RESET_TOKEN_KEY);
            deleteCrossSubdomainCookie("reset_identifier");
            localStorage.setItem("merchant", JSON.stringify(res.data.data.customer));
            setCrossSubdomainCookie("440_token", res.data.data.token, 1);
            setCrossSubdomainCookie("440_refresh_token", res.data.data.refreshToken, 30);
            setCrossSubdomainCookie("440_session_id", session_id, 30);
            router.push("/account");
          }
        } catch (error: unknown) {
          const err = error as AxiosError<{ message: string }>;
          toast.error(err.response?.data?.message || err.message || "Something went wrong");
        }
      }
    }
  };

  return (
    <div className="h-screen flex flex-col justify-center items-center px-6">
      <Card className="w-full md:w-150 md:p-12!">
        {tokenStatus === "verifying" && (
          <p className="text-center text-(--text-muted)">
            Verifying your link...
          </p>
        )}
        {tokenStatus === "invalid" && (
          <div className="my-4 text-center">
            <h1 className="text-3xl">Link expired or invalid</h1>
            <p className="text-(--text-muted) mb-6">
              This password reset link is no longer valid. Please request a new
              one.
            </p>
            <Button
              isFullWidth
              primary
              onClick={() => router.push("/forgot-password")}
            >
              Request new link
            </Button>
          </div>
        )}
        {tokenStatus === "valid" && (
          <form onSubmit={handleSubmit}>
            <div className="my-4">
              <h1 className="text-3xl">Reset Password</h1>
              <p className="text-(--text-muted)">
                Fill the form below to reset your password
              </p>
            </div>
            <Input
              input_type="password"
              element="input"
              placeholder="Enter new password"
              tag="New Password"
              name="newPassword"
              value={formValues.newPassword}
              handler={handleChange}
              required
            />
            <Input
              input_type="password"
              element="input"
              placeholder="Confirm password"
              tag="Confirm Password"
              name="confirmPassword"
              value={formValues.confirmPassword}
              handler={handleChange}
              required
            />
            <Button
              type="submit"
              isFullWidth
              primary
              isLoading={isChangePending}
            >
              {isChangePending ? "Resetting Password..." : "Reset Password"}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
};

export default ResetPassword;
