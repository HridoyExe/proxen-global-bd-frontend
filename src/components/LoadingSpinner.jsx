export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <span className="loading loading-ring loading-lg text-primary"></span>
      <p className="mt-4 text-base-content/60 font-medium">Loading catalog...</p>
    </div>
  );
}
