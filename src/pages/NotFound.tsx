import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="app-card w-full max-w-lg p-9 text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <CircleHelp className="h-7 w-7" />
        </div>
        <p className="page-eyebrow">Page unavailable</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">We couldn’t find that page</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">The link may be incorrect, or the page may have moved.</p>
        <Button asChild className="mt-7">
          <Link to="/"><ArrowLeft className="h-4 w-4" /> Return to home</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
