import ApiKeyInput from '@/components/ApiKeyInput';

export default function DashboardPage() {
  const userApiKey = 'sk-proj-abc1234567890xyz987654321';

  return (
    <main className="p-8">
      <h1 className="mb-4 text-xl font-bold">API Settings</h1>
      <ApiKeyInput apiKey={userApiKey} label="Secret API Key" />
    </main>
  );
}