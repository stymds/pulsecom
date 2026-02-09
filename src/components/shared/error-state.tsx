import { cn } from "@/lib/utils";
import { AlertTriangle, RefreshCw, XCircle, WifiOff, ServerCrash } from "lucide-react";
import { Button } from "@/components/ui/button";

type ErrorType = "generic" | "network" | "server" | "permission" | "notFound";

const ERROR_CONFIG: Record<ErrorType, { icon: typeof AlertTriangle; title: string; description: string }> = {
  generic: {
    icon: AlertTriangle,
    title: "Something went wrong",
    description: "An unexpected error occurred. Please try again.",
  },
  network: {
    icon: WifiOff,
    title: "Connection error",
    description: "Unable to connect to the server. Please check your internet connection.",
  },
  server: {
    icon: ServerCrash,
    title: "Server error",
    description: "The server encountered an error. Please try again later.",
  },
  permission: {
    icon: XCircle,
    title: "Access denied",
    description: "You don't have permission to access this resource.",
  },
  notFound: {
    icon: AlertTriangle,
    title: "Not found",
    description: "The requested resource could not be found.",
  },
};

interface ErrorStateProps {
  type?: ErrorType;
  title?: string;
  description?: string;
  error?: Error | string | null;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  type = "generic",
  title,
  description,
  error,
  onRetry,
  className,
}: ErrorStateProps) {
  const config = ERROR_CONFIG[type];
  const Icon = config.icon;

  const displayTitle = title || config.title;
  const displayDescription = description || (error ? String(error) : config.description);

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-12 px-4 text-center",
        className
      )}
    >
      <div className="rounded-full bg-destructive/10 p-4 mb-4">
        <Icon className="h-8 w-8 text-destructive" />
      </div>
      <h3 className="text-lg font-semibold mb-1">{displayTitle}</h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-4">
        {displayDescription}
      </p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Try again
        </Button>
      )}
    </div>
  );
}

interface InlineErrorProps {
  message: string;
  className?: string;
}

export function InlineError({ message, className }: InlineErrorProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive",
        className
      )}
    >
      <AlertTriangle className="h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
