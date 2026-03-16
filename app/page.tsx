import MultiStepForm from '@/components/multi-step-form';

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl text-center mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl mb-4">
          Start the Engine.
        </h1>
        <p className="text-lg text-zinc-500 max-w-xl mx-auto">
          The 777 onboarding flow. Fast, direct, and built like a financial state machine. No friction, just momentum.
        </p>
      </div>
      
      <MultiStepForm />
    </main>
  );
}
