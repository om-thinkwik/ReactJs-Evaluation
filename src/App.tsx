import CommandPalette from "./components/CommandPalette/CommandPalette";

function App() {
  return (
    <div className="bg-white min-h-screen flex flex-col items-center justify-center gap-6">
      <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
        Navigate anything, instantly.
      </h1>

      <CommandPalette />
    </div>
  );
}

export default App;
