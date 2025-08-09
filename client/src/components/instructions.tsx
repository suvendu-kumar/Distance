export default function Instructions() {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
      <div className="flex items-start space-x-3">
        <span className="material-icons text-primary text-xl flex-shrink-0 mt-0.5">info</span>
        <div className="text-sm text-blue-800">
          <h4 className="font-medium mb-2">How to use:</h4>
          <ul className="space-y-1 text-xs">
            <li>• Hold phone at eye level for best accuracy</li>
            <li>• Keep face centered in camera view</li>
            <li>• Phone will vibrate when too close</li>
            <li>• Adjust threshold based on your preference</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
