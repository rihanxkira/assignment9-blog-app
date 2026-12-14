# Fieldnotes Blog

A React blog application with create, read, update, delete, and keyword search, backed by JSON Server.

## Run locally

Install dependencies once:

```bash
npm install
```

Start the mock REST API in one terminal:

```bash
npm run server
```

Start the React app in another terminal:

```bash
npm run dev
```

The app runs on the Vite URL shown in the terminal. JSON Server exposes the `blogs` collection at `http://localhost:3001/blogs`; blog data is stored in `db.json`.

Posts support text and an optional image or video URL. Story content is limited to 1,000 words.
