'use client';

import { motion } from 'framer-motion';

export default function ParticipantsPage() {
  return (
    <div className="space-y-10 px-6">
      <div>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-4 tracking-tighter">Participantes</h1>
        <p className="text-text-secondary font-light">Listado de inscripciones a eventos. Acceso solo para administradores.</p>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5 bg-white/3">
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Evento</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Usuario</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Estado</th>
              <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Fecha</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-white/5">
              <td className="px-6 py-10 text-text-secondary text-center font-light" colSpan={4}>
                No hay datos cargados. Ejecuta la migración y agrega participantes desde el panel de Supabase.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
