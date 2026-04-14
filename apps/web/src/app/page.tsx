import { ChatContainer } from "../components/chat/ChatContainer";

export default function HomePage() {
  return (
    <main className="flex min-h-screen w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto flex w-full max-w-5xl">
        <ChatContainer />
      </div>
    </main>
  );
}
