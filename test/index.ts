import { cleanup } from "@testing-library/react";

// jsdom no trae MessageChannel (Chrome sí): React lo necesita para "await act(async ...)"
if (typeof MessageChannel === "undefined") {
  class MessageChannelSimulado {
    port1: { onmessage: ((e: unknown) => void) | null; postMessage: () => void };
    port2: { onmessage: ((e: unknown) => void) | null; postMessage: () => void };
    constructor() {
      const puerto1 = { onmessage: null as ((e: unknown) => void) | null, postMessage: () => {} };
      const puerto2 = { onmessage: null as ((e: unknown) => void) | null, postMessage: () => {} };
      puerto1.postMessage = () => {
        setTimeout(() => puerto2.onmessage && puerto2.onmessage({}), 0);
      };
      puerto2.postMessage = () => {
        setTimeout(() => puerto1.onmessage && puerto1.onmessage({}), 0);
      };
      this.port1 = puerto1;
      this.port2 = puerto2;
    }
  }
  (globalThis as unknown as { MessageChannel: unknown }).MessageChannel = MessageChannelSimulado;
}

// limpia el DOM después de cada prueba
afterEach(() => {
  cleanup();
  localStorage.clear();
});

// carga todas las pruebas *.spec.ts / *.spec.tsx de esta carpeta
const contexto = require.context("./", true, /\.spec\.tsx?$/);
contexto.keys().forEach(contexto);
