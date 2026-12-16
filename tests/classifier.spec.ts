import { expect, test } from '@playwright/test';
import * as tf from '@tensorflow/tfjs';
import { ClassificatorDF } from '../src/lib/handlers/ClassificatorDF';

test('repeated predictions release inputs and output and preserve the exported label order', async () => {
	const classifier = new ClassificatorDF();
	classifier.model = {
		async executeAsync(inputs: Record<string, tf.Tensor>) {
			expect(Object.keys(inputs)).toHaveLength(42);
			const scores = new Float32Array(56);
			scores[28 + 8] = 1;
			return tf.tensor(scores);
		}
	};
	const before = tf.memory().numTensors;
	for (let i = 0; i < 50; i++) {
		const results = await classifier.predict(Array(42).fill(0));
		expect(results).toHaveLength(28);
		expect(results[8]).toEqual({ letter: 'Ch', probability: 1 });
	}
	expect(tf.memory().numTensors).toBe(before);
});

test('failed inference releases all input tensors', async () => {
	const classifier = new ClassificatorDF();
	classifier.model = {
		async executeAsync() {
			throw new Error('inference failed');
		}
	};
	const before = tf.memory().numTensors;
	await expect(classifier.predict(Array(42).fill(0))).rejects.toThrow('inference failed');
	expect(tf.memory().numTensors).toBe(before);
});
