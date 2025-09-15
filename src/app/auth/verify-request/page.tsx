import Link from "next/link";
import { SimpleButton } from "@/components/ui/simple-button";

export default function VerifyRequest() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md border rounded-md bg-card text-card-foreground shadow-sm">
        <div className="flex flex-col space-y-1.5 p-6">
          <h3 className="text-2xl font-bold">Check your email</h3>
          <p className="text-sm text-muted-foreground">
            A sign in link has been sent to your email address.
          </p>
        </div>
        <div className="p-6 pt-0 flex flex-col items-center justify-center space-y-4">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Click the link in the email to sign in. If you don&apos;t see it, check
              your spam folder.
            </p>
          </div>
        </div>
        <div className="flex items-center p-6 pt-0">
          <div className="w-full">
            <Link href="/auth/signin" className="w-full inline-block">
              <SimpleButton variant="outline" className="w-full">
                Back to Sign In
              </SimpleButton>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
