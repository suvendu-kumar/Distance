interface DistanceDisplayProps {
  distance: number | null;
  threshold: number;
}

export default function DistanceDisplay({ distance, threshold }: DistanceDisplayProps) {
  const getDistanceColor = () => {
    if (!distance) return "text-muted-foreground";
    if (distance < threshold) return "text-error";
    if (distance < threshold * 1.5) return "text-warning";
    return "text-secondary";
  };

  const getDistanceStatus = () => {
    if (!distance) return { text: "Measuring...", color: "bg-muted", barColor: "bg-muted" };
    if (distance < threshold) {
      return { text: "Too Close!", color: "bg-error", barColor: "bg-error" };
    }
    if (distance < threshold * 1.5) {
      return { text: "Getting Close", color: "bg-warning", barColor: "bg-warning" };
    }
    return { text: "Perfect Distance", color: "bg-secondary", barColor: "bg-secondary" };
  };

  const status = getDistanceStatus();
  const percentage = distance ? Math.max(0, Math.min(100, (distance / (threshold * 2)) * 100)) : 0;

  return (
    <div className="bg-surface rounded-xl shadow-lg p-6 mb-6">
      <div className="text-center">
        <h2 className="text-lg font-medium text-foreground mb-4">Current Distance</h2>
        
        <div className="relative">
          <div className="text-6xl font-bold mb-2" data-testid="text-distance-value">
            <span className={getDistanceColor()}>
              {distance ? Math.round(distance) : "--"}
            </span>
          </div>
          <div className="text-xl text-muted-foreground mb-4">centimeters</div>
          
          {/* Status Indicator */}
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className={`w-3 h-3 rounded-full ${status.color}`} data-testid="indicator-status-dot"></div>
            <span className="text-sm font-medium text-muted-foreground" data-testid="text-status">
              {status.text}
            </span>
          </div>

          {/* Distance Bar Visualization */}
          <div className="w-full bg-muted rounded-full h-3 mb-2">
            <div 
              className={`h-3 rounded-full transition-all duration-300 ${status.barColor}`}
              style={{ width: `${percentage}%` }}
              data-testid="bar-distance-progress"
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Too Close</span>
            <span>Perfect</span>
            <span>Too Far</span>
          </div>
        </div>
      </div>
    </div>
  );
}
