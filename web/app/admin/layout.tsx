import type { ReactNode } from 'react';
import { RoleGate } from '@/libs/components/RoleGate';

const AdminLayout = ({ children }: { children: ReactNode }) => <RoleGate only="ADMIN">{children}</RoleGate>;
export default AdminLayout;
