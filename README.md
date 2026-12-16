Demo: https://pupa.martinikf.com/

## Structure
### /src
- SvelteKit app

### /static
- /models – 3D model and AI models
- wasm files
- manifest

### /3D
- Blender file for 3D model

### /python_recognition
- Python scripts for hand gesture recognition
- Dataset (~7k images)
- Note: TFDF needs linux, use Keras 2

## Developing

Use Node.js 26 LTS (recommended) and npm with the checked-in lockfile. Node.js 24 and 25 also work for local development.

```bash
npm ci
npm run dev
```

## Building

To create a production version of your app:

```bash
npm run build
```

You can preview the production build with `npm run preview`.

## Testing

```bash
npm run check
npm run lint
npm run build
npx playwright install chromium
npm test
```

The Playwright tests run the production Node server. The dev and build scripts copy the matching MediaPipe and Draco runtime files from the installed packages.

## Docker

```bash
docker build -t pupa .
docker run -p 3000:3000 pupa
```