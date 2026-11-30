# Bol Bahi Credit Ledger

Build a mobile-friendly working prototype with a microphone button, customer records, credit entries, payment tracking and a dashboard. Use sample data and support Telugu, Hindi and English."

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/663b1c82-691a-443c-93b2-80fe03a7141f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Docker

```bash
docker compose up --build
# open http://localhost:3000
```

No `.env` or API keys are required. Without Compose:

```bash
docker build -t voicekhata .
docker run -p 3000:3000 voicekhata
```

Locally without Docker: `npm run build:docker && npm start`.
