<script lang="ts">
	import { createEventDispatcher, onMount } from 'svelte';
	import type { HandLandmarker } from '@mediapipe/tasks-vision';
	import type { ClassificatorDF } from '#lib/handlers/ClassificatorDF.ts';
	import type { GestureProbability } from '#lib/models/GestureProbability.ts';
	import { processLandmarks } from '#lib/handlers/LandmarksProcessor.ts';
	import AbsoluteCenteredLoadingCircle from '#lib/components/Shared/AbsoluteCenteredLoadingCircle.svelte';

	export let msToNextPredict = 80;
	export let gestureConfidenceThreshold = 0.8;

	const dispatch = createEventDispatcher<{ gestureRecognized: GestureProbability[] }>();
	let video: HTMLVideoElement;
	let canvas: HTMLCanvasElement;
	let stream: MediaStream | undefined;
	let timer: ReturnType<typeof setTimeout>;
	let stopped = false;
	let loaded = false;
	let showVideo = true;
	let error = '';

	onMount(() => {
		void start();
		return disableCam;
	});

	export function toggleShowVideo() {
		showVideo = !showVideo;
	}

	export function disableCam() {
		stopped = true;
		clearTimeout(timer);
		stream?.getTracks().forEach((track) => track.stop());
		stream = undefined;
		if (video) video.srcObject = null;
		loaded = false;
		if (!busy) releaseModels();
	}

	// Let in-flight initialization or inference finish before freeing its resources.
	let busy = false;
	let detector: HandLandmarker | undefined;
	let classifier: ClassificatorDF | undefined;

	function releaseModels() {
		detector?.close();
		detector = undefined;
		classifier?.dispose();
		classifier = undefined;
	}

	function fail(reason: unknown) {
		if (stopped) return;
		console.error('Gesture recognition failed', reason);
		error =
			reason instanceof DOMException && reason.name === 'NotAllowedError'
				? 'Povolte přístup ke kameře a zkuste ji znovu zapnout.'
				: 'Rozpoznávání gest se nezdařilo. Zkontrolujte kameru a zkuste ji znovu zapnout.';
		disableCam();
	}

	async function start() {
		busy = true;
		try {
			const camera = await navigator.mediaDevices.getUserMedia({ video: true });
			if (stopped) {
				camera.getTracks().forEach((track) => track.stop());
				return;
			}
			stream = camera;
			camera.getVideoTracks()[0].onended = () => fail(new Error('Camera disconnected'));
			video.srcObject = camera;
			await video.play();
			if (stopped) return;

			const [{ FilesetResolver, HandLandmarker, DrawingUtils }, { ClassificatorDF }] =
				await Promise.all([
					import('@mediapipe/tasks-vision'),
					import('#lib/handlers/ClassificatorDF.ts')
				]);
			if (stopped) return;
			const vision = await FilesetResolver.forVisionTasks('/wasm-taskvision');
			if (stopped) return;
			detector = await HandLandmarker.createFromOptions(vision, {
				baseOptions: { modelAssetPath: '/models/hand_landmarker.task', delegate: 'GPU' },
				runningMode: 'VIDEO',
				numHands: 1
			});
			if (stopped) return;
			classifier = new ClassificatorDF();
			await classifier.load();
			if (stopped) return;

			const context = canvas.getContext('2d');
			if (!context) throw new Error('Canvas unavailable');
			const drawing = new DrawingUtils(context);
			loaded = true;

			async function predict() {
				if (stopped || !detector || !classifier || !context) return;
				busy = true;
				try {
					const now = performance.now();
					const [hand] = detector.detectForVideo(video, now).landmarks;
					context.clearRect(0, 0, canvas.width, canvas.height);
					if (hand) {
						const scale = showVideo ? 1 : 2.5;
						drawing.drawConnectors(hand, HandLandmarker.HAND_CONNECTIONS, {
							color: '#00FF00',
							lineWidth: 5 * scale
						});
						drawing.drawLandmarks(hand, { color: '#0000FF', lineWidth: 2 * scale });
						const input = processLandmarks(hand, video.videoWidth, video.videoHeight);
						const predictions = await classifier.predict(input);
						if (stopped) return;
						dispatch(
							'gestureRecognized',
							predictions.filter((p) => p.probability > gestureConfidenceThreshold)
						);
					}
					if (!stopped)
						timer = setTimeout(predict, Math.max(0, msToNextPredict - (performance.now() - now)));
				} catch (reason) {
					fail(reason);
				} finally {
					busy = false;
					if (stopped) releaseModels();
				}
			}

			timer = setTimeout(predict, 0);
		} catch (reason) {
			fail(reason);
		} finally {
			busy = false;
			if (stopped) releaseModels();
		}
	}
</script>

<div class="webcam_container relative flex justify-start">
	<div id="webcam_mirror" class="relative -scale-x-100">
		<video
			bind:this={video}
			class:opacity-0={!showVideo}
			class="h-full w-full"
			id="webcam"
			autoplay
			muted
			playsinline
		></video>
		<canvas
			bind:this={canvas}
			class="output_canvas absolute left-0 top-0 h-full w-full"
			id="output_canvas"
			width="2000"
			height="1500"
		></canvas>
	</div>
	{#if error}
		<p role="alert" class="absolute inset-0 flex items-center justify-center p-3 text-center">
			{error}
		</p>
	{:else if !loaded}
		<AbsoluteCenteredLoadingCircle />
	{:else}
		<button
			type="button"
			aria-label={showVideo ? 'Skrýt obraz kamery' : 'Zobrazit obraz kamery'}
			id="toggle_show_video"
			class="absolute inset-0 h-full w-full"
			onclick={toggleShowVideo}
		></button>
	{/if}
</div>
