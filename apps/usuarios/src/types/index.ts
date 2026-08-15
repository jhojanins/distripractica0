export interface Maquina {
  id: string;
  nombre: string;
  tipo: string; // 'cardio' | 'fuerza' | etc.
  qr_code: string;
  tiempo_max_uso_minutos: number;
  estado: 'libre' | 'ocupada' | 'fuera_de_servicio';
  usuario_actual?: string;
  tiempo_restante_min?: number;
  cola_espera_count?: number;
}

export interface Reserva {
  id?: string;
  usuario_id?: string;
  usuario_nombre: string;
  maquina_id: string;
  maquina_nombre: string;
  duracion_minutos: number;
  hora_inicio: string;
  hora_fin: string;
  estado: 'activa' | 'completada' | 'cancelada';
}

export interface TurnoCola {
  id?: string;
  usuario_nombre: string;
  maquina_id: string;
  maquina_nombre: string;
  posicion: number;
  estado: 'esperando' | 'notificado';
  estimado_minutos: number;
}
