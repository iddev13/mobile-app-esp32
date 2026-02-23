import { useEffect, useRef, useState } from 'react';
import { Button } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function HomeScreen() {
	const ws = useRef<WebSocket | null>(null);

	const [led, setLed] = useState(false);
	const [temperature, setTemperature] = useState(0);
	const [connected, setConnected] = useState(false);

	useEffect(() => {
		const socket = new WebSocket('ws://192.168.137.227:81');

		socket.onopen = () => {
			console.log('Connected to ESP32');
			setConnected(true);
		};

		socket.onmessage = (event) => {
			const data = JSON.parse(event.data);
			setLed(data.led);
			setTemperature(data.temperature);
		};

		socket.onerror = (error) => {
			console.log('WebSocket error:', error);
		};

		socket.onclose = () => {
			console.log('Disconnected');
			setConnected(false);
		};

		ws.current = socket;

		return () => {
			socket.close();
		};
	}, []);

	const toggleLed = () => {
		ws.current?.send('toggle');
	};

	return (
		<ThemedView className="flex-1 justify-center items-center">
			<ThemedText className="mb-5 text-3xl">ESP32 Monitor</ThemedText>
			<ThemedText>
				Status: {connected ? 'Connected' : 'Disconnected'}
			</ThemedText>
			<ThemedText>LED: {led ? 'ON' : 'OFF'}</ThemedText>
			<ThemedText>Temperature: {temperature.toFixed(1)} °C</ThemedText>
			<Button title="Toggle LED" onPress={toggleLed} />
		</ThemedView>
	);
}
