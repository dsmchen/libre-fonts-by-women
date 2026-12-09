function App() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-slate-50 p-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Vite + React + TypeScript + Tailwind
      </h1>
      <p className="max-w-md text-center text-lg text-slate-600 dark:text-slate-400">
        Edit{' '}
        <code className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-sm dark:bg-slate-800">
          src/App.tsx
        </code>{' '}
        and save to test HMR.
      </p>
    </main>
  )
}

export default App
