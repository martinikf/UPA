import type { Classificator } from './Classificator';
import * as tf from '@tensorflow/tfjs';
import { GestureProbability } from '../models/GestureProbability';

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import * as tfdf from '@tensorflow/tfjs-tfdf';

/** Supported letters for gesture recognition */
const letters = [
	'A',
	'B',
	'C',
	'D',
	'E',
	'F',
	'G',
	'H',
	'Ch',
	'I',
	'J',
	'K',
	'L',
	'M',
	'N',
	'O',
	'P',
	'Q',
	'R',
	'S',
	'T',
	'U',
	'V',
	'W',
	'X',
	'Y',
	'Z',
	'None'
];

export class ClassificatorDF implements Classificator {
	model: tfdf.TFDFModel | undefined = undefined;

	dispose() {
		this.model?.dispose();
		this.model = undefined;
	}

	/**
	 * Method to check if classificator is loaded
	 * @returns bool which is true if classification is ready to be used
	 */
	ready() {
		return this.model != undefined;
	}

	/**
	 * Loads
	 */
	async load() {
		const baseURL = `${window.location.protocol}//${window.location.host}`;
		tfdf.setLocateFile(() => {
			return `${baseURL}/inference.wasm`;
		});

		if (this.model == undefined)
			this.model = await tfdf.loadTFDFModel(`${baseURL}/models/tfjsDF/model.json`);
	}

	/**
	 * Classifies hand gestures using
	 * @param landmarks Flattened, normalized landmark coordinates
	 * @returns Array of probabilities for each supported gesture
	 */
	async predict(landmarks: number[]): Promise<GestureProbability[]> {
		if (this.model === undefined) {
			await this.load();
			if (this.model === undefined) {
				throw new Error('Model not loaded');
			}
		}

		const inputs: Record<string, tf.Tensor> = {};
		let output: tf.Tensor | undefined;
		try {
			for (let i = 0; i < 42; i++) {
				inputs[`f${i + 1}`] = tf.tensor([landmarks[i]]);
			}

			output = (await this.model.executeAsync(inputs)) as tf.Tensor;
			const values = await output.data();
			// The shipped TFDF export places class scores in the second block.
			const offset = letters.length;
			return letters.map((letter, i) => new GestureProbability(letter, values[offset + i]));
		} finally {
			tf.dispose(inputs);
			output?.dispose();
		}
	}
}
