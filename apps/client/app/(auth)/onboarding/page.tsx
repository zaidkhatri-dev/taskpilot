import OnboardingForm from "@/components/auth/forms/OnboardingForm";
import ProtectedRoute from "@/components/auth/guards/ProtectedRoute";

export default function OnboardingPage() {
  return (
    <ProtectedRoute requireOnboarding={false}>
      <div className="flex min-h-screen justify-center items-center">
        <OnboardingForm />
      </div>
    </ProtectedRoute>
  );
}
