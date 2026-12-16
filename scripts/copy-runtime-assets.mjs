import { cp, mkdir } from 'node:fs/promises';

const source = new URL('../node_modules/@mediapipe/tasks-vision/wasm/', import.meta.url);
const destination = new URL('../static/wasm-taskvision/', import.meta.url);
await mkdir(destination, { recursive: true });
await cp(source, destination, { recursive: true });

await cp(
	new URL('../node_modules/three/examples/jsm/libs/draco/gltf/', import.meta.url),
	new URL('../static/draco/', import.meta.url),
	{ recursive: true }
);
