import { Button, EmptyState } from "@kog/ui";
import { AlertTriangle } from "lucide-react";
import { Component, type ReactNode } from "react";

type CityErrorBoundaryProps = {
  children: ReactNode;
};

type CityErrorBoundaryState = {
  hasError: boolean;
};

export class CityErrorBoundary extends Component<
  CityErrorBoundaryProps,
  CityErrorBoundaryState
> {
  override state: CityErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): CityErrorBoundaryState {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full items-center justify-center bg-sidebar p-6">
          <EmptyState
            icon={<AlertTriangle className="h-5 w-5 text-destructive" />}
            heading="Could not load 3D Code City"
            description="The 3D view chunk failed to load. Reload to fetch the latest assets."
            action={
              <Button
                variant="outline"
                onClick={() => window.location.reload()}
              >
                Reload
              </Button>
            }
          />
        </div>
      );
    }

    return this.props.children;
  }
}
