export type Role = 'comprador' | 'negocio' | 'domiciliario' | 'admin';
export type Verification = 'pendiente' | 'verificado' | 'rechazado' | 'suspendido';

export interface Profile {
  id: string;
  role: Role;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
}

/** Pantalla de inicio de cada rol. */
export const HOME_BY_ROLE: Record<Role, string> = {
  comprador: '/',
  negocio: '/proveedor',
  domiciliario: '/domiciliario',
  admin: '/admin',
};

export const ROLE_LABELS: Record<Role, string> = {
  comprador: 'Comprador',
  negocio: 'Negocio',
  domiciliario: 'Domiciliario',
  admin: 'Administrador',
};
