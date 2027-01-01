"use client";

import { useState, useEffect } from "react";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import { BsGithub, BsGoogle } from "react-icons/bs";
import Input from "../../components/inputs/Input";
import Loading from "../../loading";
import { signIn, useSession } from "next-auth/react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type Variant = "LOGIN" | "REGISTER";

// The shared demo account, filled in so visitors can look around.
const DEMO_LOGIN = { name: "", email: "demo@gmail.com", password: "WhiteFlag15@" };
const EMPTY_FORM = { name: "", email: "", password: "" };

const AuthForm = () => {
  const session = useSession();
  const router = useRouter();
  const [variant, setVariant] = useState<Variant>("LOGIN");
  const [isLoading, setIsLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    if (session?.status === "authenticated") {
      setIsRedirecting(true);
      router.replace("/calendar");
    }
  }, [session?.status, router]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FieldValues>({ defaultValues: DEMO_LOGIN });

  const toggleVariant = () => {
    // The demo login is only useful for signing in.
    reset(variant === "LOGIN" ? EMPTY_FORM : DEMO_LOGIN);
    setVariant(variant === "LOGIN" ? "REGISTER" : "LOGIN");
  };

  const onSubmit: SubmitHandler<FieldValues> = async (data) => {
    setIsLoading(true);
    try {
      if (variant === "REGISTER") {
        const response = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          const body = await response.json().catch(() => null);
          toast.error(body?.error || "Could not create the account. Try again.");
          setIsLoading(false);
          return;
        }
      }

      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });
      if (!result?.ok || result.error) {
        toast.error("Wrong email or password");
        setIsLoading(false);
        return;
      }
      // The session update above moves on to the calendar.
      setIsRedirecting(true);
    } catch {
      toast.error("Could not reach the server. Try again.");
      setIsLoading(false);
    }
  };

  const socialAction = (action: string) => {
    setIsLoading(true);
    signIn(action).catch(() => {
      toast.error("Could not sign in. Try again.");
      setIsLoading(false);
    });
  };

  const isNew = variant === "REGISTER";

  if (isRedirecting) return <Loading />;

  return (
    <>
      <h1 className="text-[34px] font-bold leading-tight tracking-tight">
        {isNew ? "Create your account" : "Sign in"}
      </h1>
      {!isNew && (
        <p className="mt-1 text-soft">A demo account is filled in, so you can look around.</p>
      )}

      <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
        {isNew && (
          <Input
            id="name"
            label="Name"
            register={register}
            errors={errors}
            disabled={isLoading}
            required
          />
        )}
        <Input
          id="email"
          label="Email"
          type="email"
          register={register}
          errors={errors}
          disabled={isLoading}
          required
        />
        <Input
          id="password"
          label="Password"
          type="password"
          autoComplete={isNew ? "new-password" : "current-password"}
          register={register}
          errors={errors}
          disabled={isLoading}
          required
        />
        <button type="submit" disabled={isLoading} className="btn-main w-full">
          {isLoading ? "One moment" : isNew ? "Create account" : "Sign in"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-sm text-soft before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        or
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button type="button" disabled={isLoading} onClick={() => socialAction("google")} className="btn-quiet">
          <BsGoogle aria-hidden="true" /> Google
        </button>
        <button type="button" disabled={isLoading} onClick={() => socialAction("github")} className="btn-quiet">
          <BsGithub aria-hidden="true" /> GitHub
        </button>
      </div>

      <p className="mt-6 text-soft">
        {isNew ? "Already have an account?" : "New here?"}{" "}
        <button
          type="button"
          onClick={toggleVariant}
          className="min-h-11 font-semibold text-ink underline decoration-ember decoration-2 underline-offset-4"
        >
          {isNew ? "Sign in" : "Create an account"}
        </button>
      </p>
    </>
  );
};

export default AuthForm;
