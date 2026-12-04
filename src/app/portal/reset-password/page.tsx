import type { Metadata } from "next";
import { SetPasswordForm } from "@/components/portal/SetPasswordForm";

export const metadata: Metadata = {
  title: "Set a new password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <div className="force-light grid min-h-dvh place-items-center bg-canvas px-6 py-12 font-sans">
      <div className="w-full max-w-sm">
        <SetPasswordForm />
      </div>
    </div>
  );
}
