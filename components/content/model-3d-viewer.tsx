'use client';

import { Component, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bounds, Center, OrbitControls, useGLTF } from '@react-three/drei';
import { Download, Move3d, RotateCcw } from 'lucide-react';
import type { ModelFormat } from '@/lib/content-blocks';

interface Model3DViewerProps {
  url: string;
  format: ModelFormat;
  label?: string;
  poster?: string;
}

function FallbackNotice({
  url,
  format,
  message,
}: {
  url: string;
  format: ModelFormat;
  message: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-8 text-center">
      <Move3d className="mx-auto mb-4 h-9 w-9 text-text-muted" aria-hidden="true" />
      <p className="mb-4 text-sm text-text-secondary font-light" role="note">
        {message}
      </p>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-text-primary transition-colors hover:bg-white/10"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Descargar modelo ({format.toUpperCase()})
      </a>
    </div>
  );
}

class ModelErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // El fallback accesible se muestra al usuario.
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function ModelScene({
  url,
  rotation,
  onLoaded,
}: {
  url: string;
  rotation: { x: number; y: number };
  onLoaded: () => void;
}) {
  const gltf = useGLTF(url);
  const scene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  useEffect(() => {
    onLoaded();
  }, [onLoaded]);

  return (
    <group rotation={[rotation.x, rotation.y, 0]}>
      <Center>
        <primitive object={scene} />
      </Center>
    </group>
  );
}

export default function Model3DViewer({
  url,
  format,
  label = 'Modelo 3D',
  poster,
}: Model3DViewerProps) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [rotation, setRotation] = useState({ x: 0.1, y: 0.5 });

  const handleLoaded = useCallback(() => setLoaded(true), []);

  useEffect(() => {
    setLoaded(false);
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      setSupported(Boolean(gl));
    } catch {
      setSupported(false);
    }
  }, [url]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = 0.18;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setRotation((r) => ({ ...r, y: r.y - step }));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setRotation((r) => ({ ...r, y: r.y + step }));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setRotation((r) => ({ ...r, x: Math.max(-1.2, r.x - step) }));
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setRotation((r) => ({ ...r, x: Math.min(1.2, r.x + step) }));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setRotation({ x: 0.1, y: 0.5 });
    }
  }

  if (supported === false) {
    return (
      <FallbackNotice
        url={url}
        format={format}
        message="Tu navegador no puede mostrar modelos 3D (WebGL no disponible). Puedes descargar el modelo para verlo en otra aplicación."
      />
    );
  }

  const fallback = (
    <FallbackNotice
      url={url}
      format={format}
      message="No se pudo cargar la vista 3D del modelo. Puedes descargarlo para verlo en otra aplicación."
    />
  );

  return (
    <div className="space-y-3">
      <div
        role="group"
        tabIndex={0}
        aria-label={`${label}. Visor 3D interactivo. Usa las flechas del teclado para girar el modelo o arrastra con el ratón.`}
        onKeyDown={handleKeyDown}
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      >
        {poster ? (
          // Póster de respaldo mientras se carga el visor 3D.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={poster}
            alt=""
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              loaded ? 'opacity-0' : 'opacity-70'
            }`}
          />
        ) : null}

        {!loaded && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/30 text-sm font-light text-text-secondary">
            Cargando modelo 3D…
          </div>
        )}

        <div className="relative z-0 h-[320px] w-full md:h-[420px]">
          <ModelErrorBoundary key={url} fallback={<div className="p-4">{fallback}</div>}>
            <Suspense fallback={null}>
              <Canvas
                dpr={[1, 2]}
                camera={{ position: [0, 0, 4], fov: 45 }}
                gl={{ antialias: true, alpha: true }}
              >
                <ambientLight intensity={1.1} />
                <directionalLight position={[4, 6, 5]} intensity={2} />
                <directionalLight position={[-4, -2, -4]} intensity={0.8} />
                <Bounds fit clip observe margin={1.2}>
                  <ModelScene url={url} rotation={rotation} onLoaded={handleLoaded} />
                </Bounds>
                <OrbitControls makeDefault enablePan={false} />
              </Canvas>
            </Suspense>
          </ModelErrorBoundary>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-text-muted">
        <span className="inline-flex items-center gap-1.5 font-light">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Arrastra para girar · rueda para acercar · flechas del teclado para rotar
        </span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-bold text-[var(--accent)] underline underline-offset-2 hover:opacity-80"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Descargar modelo
        </a>
      </div>
    </div>
  );
}
