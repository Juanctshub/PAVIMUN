import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Volume2, VolumeX } from 'lucide-react';
import { MUSIC_OFF_ROUTES } from '../lib/routes';
import { useMusicButtonHidden } from '../hooks/useHideNav';
import { fadeAudio, onFirstGesture } from '../lib/audio';
import { setMediaSessionMetadata } from '../lib/mediaSession';

const TARGET_VOL = 0.25; // Volumen suave, no duro

const GlobalMusicPlayer = () => {
    const location = useLocation();
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const forceHideButton = useMusicButtonHidden();
    const prevWasCommittee = useRef(false);
    const stopFadeRef = useRef<(() => void) | null>(null);
    const isCommitteePage = MUSIC_OFF_ROUTES.includes(location.pathname);

    const stopFade = () => {
        stopFadeRef.current?.();
        stopFadeRef.current = null;
    };

    // Tarjeta de reproducción del sistema con el emblema grande y sin fondo.
    useEffect(() => {
        setMediaSessionMetadata('PAVIMUN · II Edición', 'Modelo de Naciones Unidas');
    }, []);

    // Arranque tras el splash: solo después de un gesto del usuario.
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        let cancelGesture: (() => void) | null = null;
        let startTimer: ReturnType<typeof setTimeout> | null = null;

        const start = () => {
            if (MUSIC_OFF_ROUTES.includes(window.location.pathname)) return;
            audio.volume = 0;
            audio.play().then(() => {
                setIsPlaying(true);
                stopFade();
                stopFadeRef.current = fadeAudio(audio, TARGET_VOL, 2500, 50);
            }).catch(() => {
                cancelGesture = onFirstGesture(start);
            });
        };

        // Deja que termine el splash antes de arrancar.
        startTimer = setTimeout(() => {
            cancelGesture = onFirstGesture(start);
        }, 4500);

        return () => {
            if (startTimer) clearTimeout(startTimer);
            cancelGesture?.();
            stopFade();
            audio.pause();
            audio.currentTime = 0;
        };
    }, []);

    // Cambios de ruta: solo al entrar o salir de una ruta con música propia.
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const wasCommittee = prevWasCommittee.current;
        prevWasCommittee.current = isCommitteePage;
        if (!wasCommittee && !isCommitteePage) return;

        stopFade();

        if (isCommitteePage && !wasCommittee) {
            // Fade-out y pausa al entrar a un comité o al banco.
            const startVol = audio.volume;
            const steps = 20;
            let i = 0;
            const fadeOut = setInterval(() => {
                i += 1;
                audio.volume = Math.max(0, startVol * (1 - i / steps));
                if (i >= steps) {
                    clearInterval(fadeOut);
                    audio.pause();
                    setIsPlaying(false);
                    stopFadeRef.current = null;
                }
            }, 30);
            stopFadeRef.current = () => clearInterval(fadeOut);
        } else if (!isCommitteePage && wasCommittee) {
            audio.volume = 0;
            audio.play().then(() => {
                setIsPlaying(true);
                stopFadeRef.current = fadeAudio(audio, TARGET_VOL, 2500, 50);
            }).catch(() => setIsPlaying(false));
        }

        return stopFade;
    }, [location.pathname, isCommitteePage]);

    const toggleMusic = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
        } else {
            stopFade();
            audioRef.current.volume = TARGET_VOL;
            audioRef.current.play().then(() => setIsPlaying(true)).catch(() => undefined);
        }
    };

    return (
        <>
            {/* The actual audio element bound to React DOM */}
            <audio ref={audioRef} src="/audio/musica.mp3" loop preload="none" />

            {!isCommitteePage && !forceHideButton && (
                <button
                    onClick={toggleMusic}
                    className="group fixed bottom-4 right-4 z-[60] sm:bottom-6 sm:right-6"
                    title={isPlaying ? 'Pausar música' : 'Reproducir música'}
                    aria-label={isPlaying ? 'Pausar música' : 'Reproducir música'}
                >
                    {isPlaying && (
                        <div className="absolute inset-0 rounded-full bg-[#1a237e]/30 animate-ping" />
                    )}
                    <div className={`relative p-3 sm:p-3.5 rounded-full backdrop-blur-xl border shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 ${isPlaying
                        ? 'bg-[#1a237e]/90 border-[#1a237e]/50 text-white shadow-[#1a237e]/30'
                        : 'bg-white/80 border-gray-200 text-gray-500 hover:text-[#1a237e] shadow-black/10'
                        }`}>
                        {isPlaying ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                    </div>
                    <div className="absolute bottom-full right-0 mb-2 px-3 py-1.5 bg-black/80 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        {isPlaying ? 'Pausar música' : 'Reproducir música'}
                    </div>
                </button>
            )}
        </>
    );
};

export default GlobalMusicPlayer;
