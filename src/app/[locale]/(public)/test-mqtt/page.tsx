'use client';

import { useEffect, useState } from 'react';
import { MqttProvider, useMqtt } from '@/providers/MqttProvider';

function TestContent() {
  const { client, isConnected } = useMqtt();
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!client || !isConnected) return;

    client.subscribe('test/#');

    const handler = (topic: string, payload: Buffer) => {
      setMessage(`Topic: ${topic} | Mesaj: ${payload.toString()}`);
    };

    client.on('message', handler);

    return () => {
      client.off('message', handler);
    };
  }, [client, isConnected]);

  const publishTest = () => {
    if (client && isConnected) {
      client.publish('test/hello', 'Salut din provider - ' + new Date().toLocaleTimeString());
    }
  };

  return (
    <div style={{ padding: 40, fontFamily: 'sans-serif' }}>
      <h1>Test conexiune EMQX (prin Provider)</h1>
      <p>
        <strong>Status:</strong>{' '}
        {isConnected ? 'Conectat cu succes la EMQX' : 'Se conectează...'}
      </p>

      <button onClick={publishTest} style={{ padding: '10px 20px', marginTop: 20 }}>
        Trimite mesaj de test
      </button>

      {message && (
        <div style={{ marginTop: 20, padding: 10, background: '#f0f0f0' }}>
          {message}
        </div>
      )}
    </div>
  );
}

export default function TestMqttPage() {
  return (
    <MqttProvider>
      <TestContent />
    </MqttProvider>
  );
}