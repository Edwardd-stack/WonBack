import type { ReactNode } from 'react';
import { RoleGate } from '@/libs/components/RoleGate';

const AgentLayout = ({ children }: { children: ReactNode }) => <RoleGate only="AGENT">{children}</RoleGate>;
export default AgentLayout;
