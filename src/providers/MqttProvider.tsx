'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import mqtt, { MqttClient } from 'mqtt';

type MqttContextType = {
  client: MqttClient | null;
  isConnected: boolean;
};

const MqttContext = createContext<MqttContextType>({
  client: null,
  isConnected: false,
});

export function useMqtt() {
  return useContext(MqttContext);
}

export function MqttProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<MqttClient | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const brokerUrl = 'wss://ya6d7217.aka.eu-central-1.emqxsl.com:8084/mqtt';

    const mqttClient = mqtt.connect(brokerUrl, {
      username: 'x2pay',
      password: 'x2pay2027@', // 
      clientId: 'dashboard-' + Math.random().toString(16).slice(2, 10),
      clean: true,
      reconnectPeriod: 2000,
      connectTimeout: 30 * 1000,
    });

    mqttClient.on('connect', () => {
      console.log('MQTT connected');
      setIsConnected(true);
    });

    mqttClient.on('error', (err) => {
      console.error('MQTT error:', err);
    });

    mqttClient.on('close', () => {
      setIsConnected(false);
    });

    setClient(mqttClient);

    return () => {
      mqttClient.end();
    };
  }, []);

  return (
    <MqttContext.Provider value={{ client, isConnected }}>
      {children}
    </MqttContext.Provider>
  );
}