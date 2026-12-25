# ADR 005 - Guided demo and presentation

Accepted locally for increment 5.2.

- Prepare synthetic cases sequentially through a private Session and simulateLead. Keep snapshots for invalid input, creation, replay, business duplicate and key conflict. Scene navigation reads those snapshots without changing counters. The example illustrates sequential processing only.
- Restart remounts Story. AbortSignal stops subsequent submissions and late updates. In-flight engine work can finish in the discarded session. The workspace remains mounted behind a native modal dialog.
- Presentation uses the same scene tree. Fullscreen requires a click and remains optional. Escape returns to the guided view and then to the launcher. The browser can consume Escape first to exit fullscreen.
- Manual navigation is the default. Auto-advance uses one timeout per scene, 12 seconds at 1×, and stops at the outcome. Pause preserves remaining scene time. Navigation, speed changes and unmount clean up the previous timeout.
- Keep HTTP results available immediately. motionPath orders completed and failed stages only. CSS animates those stages and adjacent transfers. Keyed elements discard stale effects. Stage inspection reports unavailable intermediate data explicitly.
- Durations in tour.css are illustrative. Microinteractions use 150 ms, scene entry 510 ms, each executed stage 470 ms and the score ring 840 ms. Reduced motion and manual suppression preserve the final values. Only explicit playback changes scenes automatically.

El mismo recorrido sirve para explorar y presentar. Los tiempos visuales no miden latencia de n8n. No se graba contenido ni se guardan preferencias. La sesión independiente se descarta al cerrar el recorrido.
