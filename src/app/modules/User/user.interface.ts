export type TUser = {
  id?: number;
  name: string;
  email: string;
  password?: string;
  phone: string;
  role: 'admin' | 'customer';
};
