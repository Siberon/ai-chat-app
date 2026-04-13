# AI Chat App

Production-ready AI chat web app with a `Next.js` frontend, an `Express` backend, streaming responses, bounded conversation memory, Markdown rendering, copy-to-clipboard, and a responsive chat UI. The backend supports both a local `mock` provider for UI testing and `OpenAI` for real model responses.

## Project Structure

```text
.
|-- apps
|   |-- api
|   |   |-- src
|   |   |   |-- app.ts
|   |   |   |-- config/env.ts
|   |   |   |-- routes/chat.ts
|   |   |   |-- server.ts
|   |   |   |-- services/openaiChatService.ts
|   |   |   |-- types/chat.ts
|   |   |   `-- utils/history.ts
|   `-- web
|       |-- src
|       |   |-- app
|       |   |   |-- globals.css
|       |   |   |-- layout.tsx
|       |   |   `-- page.tsx
|       |   |-- components/chat
|       |   |   |-- ChatContainer.tsx
|       |   |   |-- ChatInput.tsx
|       |   |   |-- MessageItem.tsx
|       |   |   `-- MessageList.tsx
|       |   `-- lib
|       |       |-- api/chat.ts
|       |       `-- chat
|       |           |-- stream.ts
|       |           `-- types.ts
|       |-- next.config.ts
|       `-- postcss.config.mjs
|-- .gitignore
`-- package.json
```

## Features

- ChatGPT-style message list with user and assistant messages
- Streaming assistant responses from the backend to the browser
- Frontend conversation memory with bounded context
- Backend history limiting as a second safety layer
- Auto-scroll, loading state, disabled input while generating, and Enter-to-send
- Markdown rendering for assistant messages
- Copy-to-clipboard button for assistant responses
- Responsive layout with light and dark mode support

## Requirements

- Node.js 20 or newer
- An OpenAI API key only when using `CHAT_PROVIDER=openai`

## Environment Setup

1. Copy the example environment files:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.local.example apps/web/.env.local
```

2. Update the API environment values in `apps/api/.env`:

```env
PORT=3001
WEB_ORIGIN=http://localhost:3000
CHAT_PROVIDER=mock
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
```

3. Choose your backend provider mode:

- `CHAT_PROVIDER=mock`
  - Best for frontend and streaming UI testing
  - Does not require an OpenAI subscription or API key
  - Streams a deterministic mocked assistant response from the backend
- `CHAT_PROVIDER=openai`
  - Uses the OpenAI API for real assistant output
  - Requires `OPENAI_API_KEY` to be set

4. Update the frontend environment value in `apps/web/.env.local` if your API runs on a different origin:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Install Dependencies

From the repository root:

```bash
npm install
```

## Run Locally

### Start frontend and backend together

```bash
npm run dev
```

This starts:

- Web app: `http://localhost:3000`
- API server: `http://localhost:3001`

### Test with the mock provider

With `CHAT_PROVIDER=mock`, send a message like `Hi` and the assistant should stream back a mocked response without needing OpenAI.

### Switch to real OpenAI later

When you are ready to use a real model, set:

```env
CHAT_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key
```

Then restart the API server.

### Run apps individually

```bash
npm run dev --workspace apps/web
npm run dev --workspace apps/api
```

## Production Build

```bash
npm run build
npm run start
```

## API Contract

### `POST /api/chat`

Request body:

```json
{
  "messages": [
    { "role": "user", "content": "Hello" },
    { "role": "assistant", "content": "Hi there!" }
  ]
}
```

Response:

- `200 OK` with a streamed plain-text response body
- `400` for invalid payloads
- `500` for generation failures

## Verification Checklist

- Open the web app and send a prompt
- Confirm the backend receives the message history
- Confirm the assistant response streams into the last assistant bubble
- Confirm the input is disabled during generation
- Confirm the view auto-scrolls to the latest message
- Confirm invalid or failed requests surface a readable error message
