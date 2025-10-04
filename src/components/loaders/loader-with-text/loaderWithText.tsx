function LoaderWithText() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <div className="relative">
        <div className="w-36 h-36 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-center text-lg font-medium text-indigo-600">Loading</span>
        </div>
      </div>
    </div>
  );
}

export default LoaderWithText;
