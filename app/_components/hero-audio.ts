/**
 * Jembatan antara pemutar suara di hero dan gelombang 3D.
 * Pemutar menulis kerasnya suara (0..1) di setiap frame, gelombang membacanya di useFrame.
 * Sengaja berupa objek biasa (bukan state React) agar tidak memicu render ulang 60x/detik.
 */
export const heroAudio = { level: 0 };
